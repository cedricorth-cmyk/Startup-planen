#!/usr/bin/env python3
"""Erzeugt js/plzdaten.js: Postleitzahl -> Landkreis -> zuständige Kammern.

Aufruf:  python3 tools/plzdaten.py PFAD/ZU/streets.updated.csv

Eingaben:
- streets.updated.csv aus https://github.com/openpotato/openplzapi.data (src/de/osm/),
  abgeleitet aus OpenStreetMap, Lizenz ODbL 1.0.
- tools/kreise.json: Kreisfreie Städte und Landkreise, Statistisches Bundesamt,
  Gebietsstand 31.12.2024.
- tools/bezirke.py: Kammerbezirke mit Quelle je Kammer.
- js/regionen.js: die Kammern, die die App anzeigt.
"""
import csv, json, os, subprocess, sys
from collections import Counter, defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
LAND = {'sh': '01', 'hh': '02', 'ni': '03', 'hb': '04', 'nw': '05', 'he': '06', 'rp': '07',
        'bw': '08', 'by': '09', 'sl': '10', 'be': '11', 'bb': '12', 'mv': '13', 'sn': '14',
        'st': '15', 'th': '16'}
STADT = ('Kreisfreie Stadt', 'Stadtkreis')
# Kammern, deren Bezirk nicht aus Satzung oder Verordnung im Wortlaut belegt ist
NUR_WEBAUFTRITT = set()  # derzeit keine
# Änderungen nach dem Gebietsstand von kreise.json und den Gemeindedaten.
# Hanau ist seit 01.01.2026 kreisfrei (GVBl. Hessen 2025 Nr. 16). Der Schlüssel ist nur intern.
GEMEINDENAMEN = {}
NEUE_KREISE = {'06415': ['Hanau, Stadt', 'Kreisfreie Stadt']}
UMSCHLUESSELN = {'06435014': '06415000'}


def lade_kammern():
    js = "const R=require('./js/regionen.js');console.log(JSON.stringify(R.laender.map(l=>[l.id,l.ihk.map(k=>k[0]),l.hwk.map(k=>k[0])])))"
    aus = subprocess.run(['node', '-e', js], cwd=WURZEL, capture_output=True, text=True, check=True)
    return json.loads(aus.stdout)


def gemeinde_wort(wort):
    code, _, name = wort.partition('=')
    if not name:
        raise SystemExit(f'Gemeinde {code}: in tools/bezirke.py fehlt der Name')
    GEMEINDENAMEN[code] = name
    return code


def kreis_finden(kreise, land, wort):
    art = None
    if wort[:2] in ('s:', 'l:'):
        art, wort = wort[0], wort[2:]
    kandidaten = []
    for code, (name, typ) in kreise.items():
        if code[:2] != land or (art == 's' and typ not in STADT) or (art == 'l' and typ in STADT):
            continue
        kandidaten.append((code, name.split(',')[0]))
    for passt in (lambda n: n == wort,
                  lambda n: n.split(' (')[0] == wort,
                  lambda n: n.startswith(wort + ' '),
                  lambda n: n in ('Landkreis ' + wort, 'Städteregion ' + wort, 'Region ' + wort, 'Regionalverband ' + wort)):
        treffer = [c for c, n in kandidaten if passt(n)]
        if len(treffer) == 1:
            return treffer[0]
        if treffer:
            raise SystemExit(f'Mehrdeutig in Land {land}: {wort} -> {treffer}')
    raise SystemExit(f'Unbekannter Kreis in Land {land}: {wort}')


def gebiet(kreise, land, text):
    """Liefert (ganze Kreise, zusätzliche Gemeinden, ausgenommene Kreise, ausgenommene Gemeinden)."""
    ein_k, ein_g, aus_k, aus_g = set(), set(), set(), set()
    for wort in (w.strip() for w in text.split(';')):
        if not wort:
            continue
        minus = wort.startswith('-')
        wort = wort[1:].strip() if minus else wort
        k, g = (aus_k, aus_g) if minus else (ein_k, ein_g)
        if wort.startswith('g:'):
            g.add(gemeinde_wort(wort[2:]))
        elif wort.startswith('land:'):
            k.update(c for c in kreise if c[:2] == wort[5:])
        elif wort.startswith('r:'):
            k.update(c for c in kreise if c[:3] == '0' * (3 - len(wort[2:])) + wort[2:])
        else:
            k.add(kreis_finden(kreise, land, wort))
    return ein_k, ein_g, aus_k, aus_g


def zustaendig(gebiete, gemeinde):
    kreis = gemeinde[:5]
    treffer = []
    for name, (ein_k, ein_g, aus_k, aus_g) in gebiete.items():
        if gemeinde in aus_g or kreis in aus_k:
            continue
        if kreis in ein_k or gemeinde in ein_g:
            treffer.append(name)
    return treffer


def bauen(csv_pfad):
    kreise = json.load(open(os.path.join(HIER, 'kreise.json'), encoding='utf-8'))
    kreise.update(NEUE_KREISE)
    quelle = {}
    exec(open(os.path.join(HIER, 'bezirke.py'), encoding='utf-8').read(), quelle)
    ihk_gebiete, hwk_gebiete = {}, {}
    for land_id, ihks, hwks in lade_kammern():
        for namen, daten, ziel in ((ihks, quelle['IHK'], ihk_gebiete), (hwks, quelle['HWK'], hwk_gebiete)):
            for name in namen:
                ziel[name] = gebiet(kreise, LAND[land_id], daten[name][1])

    plz_gemeinden = defaultdict(Counter)
    ortsnamen = defaultdict(set)
    with open(csv_pfad, encoding='utf-8') as f:
        for zeile in csv.DictReader(f):
            gemeinde = UMSCHLUESSELN.get(zeile['RegionalKey'], zeile['RegionalKey'])
            plz_gemeinden[zeile['PostalCode']][gemeinde] += 1
            ortsnamen[gemeinde].add(zeile['Locality'])
    for code, name in GEMEINDENAMEN.items():
        if not any(o == name or o.startswith(name + ' ') for o in ortsnamen.get(code, ())):
            raise SystemExit(f'Gemeindeschlüssel {code} passt nicht zu {name}: {sorted(ortsnamen.get(code, ()))}')

    ihk_namen, hwk_namen = list(ihk_gebiete), list(hwk_gebiete)
    einheiten, nummer, gruppen = [], {}, defaultdict(list)
    for plz in sorted(plz_gemeinden):
        gewicht = Counter()
        for gemeinde, anzahl in plz_gemeinden[plz].items():
            if gemeinde[:5] not in kreise:
                raise SystemExit(f'PLZ {plz}: Gemeinde {gemeinde} gehört zu keinem Kreis der Liste')
            einheit = (gemeinde[:5],
                       tuple(sorted(ihk_namen.index(n) for n in zustaendig(ihk_gebiete, gemeinde))),
                       tuple(sorted(hwk_namen.index(n) for n in zustaendig(hwk_gebiete, gemeinde))))
            if not einheit[1] or not einheit[2]:
                raise SystemExit(f'PLZ {plz}, Gemeinde {gemeinde}: keine Kammer zugeordnet')
            gewicht[einheit] += anzahl
        folge = []
        for einheit, _ in sorted(gewicht.items(), key=lambda e: (-e[1], e[0])):
            if einheit not in nummer:
                nummer[einheit] = len(einheiten)
                einheiten.append(einheit)
            folge.append(nummer[einheit])
        gruppen[tuple(folge)].append(plz)

    # Jeder Kreis braucht mindestens eine IHK und eine HWK, auch ohne Postleitzahl
    for code in kreise:
        for gebiete in (ihk_gebiete, hwk_gebiete):
            if not any(code in g[0] or any(x[:5] == code for x in g[1]) for g in gebiete.values()):
                raise SystemExit(f'Kreis {code} {kreise[code][0]} ohne Kammer')

    def kreisname(code):
        name, typ = kreise[code]
        kurz = name.split(',')[0]
        if typ in STADT:
            return 'Stadt ' + kurz
        if kurz.startswith(('Städteregion', 'Region ', 'Regionalverband')) or 'kreis' in kurz.lower():
            return kurz
        return ('Kreis ' if typ == 'Kreis' else 'Landkreis ') + kurz

    benutzt = sorted({e[0] for e in einheiten} | set(kreise))
    daten = {
        'stand': quelle['ABGERUFEN'],
        'kreise': {c: kreisname(c) for c in benutzt},
        'ihk': ihk_namen,
        'hwk': hwk_namen,
        'quellen': {name: [url, 0 if name in NUR_WEBAUFTRITT else 1]
                    for tabelle in (quelle['IHK'], quelle['HWK']) for name, (url, _) in tabelle.items()},
        'einheiten': [[k, list(i), list(h)] for k, i, h in einheiten],
        'plz': [[list(folge), ''.join(liste)] for folge, liste in sorted(gruppen.items())],
    }
    text = ('/* Postleitzahl -> Landkreis -> Kammern. Erzeugt mit tools/plzdaten.py, nicht von Hand ändern.\n'
            ' * Postleitzahlen und Gemeinden: © OpenStreetMap-Mitwirkende, über openpotato/openplzapi.data.\n'
            ' * Diese abgeleitete Datenbank steht unter der Open Database License (ODbL) 1.0:\n'
            ' * https://opendatacommons.org/licenses/odbl/1-0/\n'
            ' * Kreisnamen: Statistisches Bundesamt. Kammerbezirke: Quelle je Kammer unter "quellen"\n'
            ' * ([Adresse, 1 = Wortlaut aus Satzung oder Verordnung, 0 = Suchauszug oder Webauftritt]),\n'
            f' * abgerufen am {quelle["ABGERUFEN"]}. */\n'
            "(function (global) {\n  'use strict';\n  var PLZDATEN = "
            + json.dumps(daten, ensure_ascii=False, separators=(',', ':'))
            + ";\n  if (typeof module !== 'undefined' && module.exports) module.exports = PLZDATEN;\n"
              '  else global.PLZDATEN = PLZDATEN;\n})(this);\n')
    with open(os.path.join(WURZEL, 'js', 'plzdaten.js'), 'w', encoding='utf-8') as f:
        f.write(text)
    mehr = sum(len(l) for f_, l in gruppen.items() if len(f_) > 1)
    print(f'{len(plz_gemeinden)} PLZ, davon {mehr} mit mehreren Möglichkeiten, {len(einheiten)} Einheiten, {len(text.encode())} Bytes')
    geteilt = sorted({kreisname(k) for k, i, h in einheiten if len(i) > 1 or len(h) > 1}
                     | {kreisname(k) for k in kreise if len({(i, h) for k2, i, h in einheiten if k2 == k}) > 1})
    print('Geteilte Kreise:', ', '.join(geteilt))
    zweifach = [(kreisname(k), [ihk_namen[x] for x in i], [hwk_namen[x] for x in h]) for k, i, h in einheiten if len(i) > 1 or len(h) > 1]
    for z in zweifach:
        print('  doppelt:', z)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    bauen(sys.argv[1])
