'use strict';

/*
 * Nachgerechnete Beispielfälle. Die Rechenwege stehen als Kommentar dabei,
 * damit man sie mit dem Taschenrechner prüfen kann.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/rechner.js');
const W = require('../js/werte-2027.js');
const P = require('../js/plan.js');

const nahe = (ist, soll, was) => assert.ok(Math.abs(ist - soll) < 0.01, `${was || ''} ${ist} statt ${soll}`);

const haupt = {
  modus: 'haupt', netto: '2.500', kosten: '300', abrechenbar: '25', kundenstunden: '60',
  urlaub: '', krank: '', vorsorge: '', zusatz: '', hebesatz: '', gehalt: '', nettoVoll: '',
  taetigkeit: 'frei', kirche: 'keine', kinder: 'nein'
};
const neben = Object.assign({}, haupt, {
  modus: 'neben', netto: '500', gehalt: '45.000', abrechenbar: '8', taetigkeit: 'gewerbe', kinder: 'ja'
});
const mit = (basis, aenderung) => Object.assign({}, basis, aenderung);
const opt = (aenderung) => Object.assign({ tarif: W.tarif, zusatz: 2.9, hebesatz: 400, gewerbe: false, kirche: 0, kinderlos: true, anPauschbetrag: 1430 }, aenderung);

test('Geltender Tarif 2026 stimmt mit bmf-steuerrechner.de überein (abgerufen am 22.12.2026)', () => {
  const amtlich = [
    [15000, 435, 0], [30000, 4217, 0], [60000, 14233, 0],
    [100000, 30864, 1251.16], [130000, 43464, 2390.52], [300000, 115529, 6354.09]
  ];
  for (const [zve, est, soli] of amtlich) {
    assert.equal(R.einkommensteuer(zve, W.tarifGeltendesRecht), est, `ESt ${zve}`);
    nahe(R.solidaritaetszuschlag(est), soli, `Soli ${zve}`);
  }
});

test('Entwurfstarif 2027: Beispiele je Tarifzone', () => {
  assert.equal(R.einkommensteuer(12564), 0);
  // y = (15000 − 12564) / 10000 = 0,2436; (952,24·y + 1400)·y = 397,55
  assert.equal(R.einkommensteuer(15000), 397);
  // z = (30000 − 17799) / 10000 = 1,2201; (170,74·z + 2397)·z + 993,86 = 4172,61
  assert.equal(R.einkommensteuer(30000), 4172);
  assert.equal(R.einkommensteuer(100000), 30758); // 0,42·100000 − 11241,73
  assert.equal(R.einkommensteuer(260000), 98258); // 0,45·260000 − 18741,70
  assert.equal(R.einkommensteuer(300000), 116658); // 0,47·300000 − 24341,68
  // Keine Sprünge an den Zonengrenzen.
  for (const grenze of [12564, 17799, 70600, 249999, 279999]) {
    assert.ok(R.einkommensteuer(grenze + 1) - R.einkommensteuer(grenze) <= 1, `Grenze ${grenze}`);
  }
});

test('Solidaritätszuschlag: Freigrenze und Milderungszone', () => {
  assert.equal(R.solidaritaetszuschlag(20350), 0);
  nahe(R.solidaritaetszuschlag(20450), 11.90); // 11,9 % von 100 €
  nahe(R.solidaritaetszuschlag(60000), 3300); // 5,5 %
});

test('Hauptberuf, 48.000 € Gewinn, freiberuflich, ohne Kinder', () => {
  // KV 48000 · 17,5 % = 8400; PV 48000 · 4,5 % = 2160
  // zvE = 48000 − 96 % von 8400 − 2160 − 36 = 37740; ESt = 6452
  const e = R.hauptberuf(48000, opt());
  nahe(e.posten.krankenversicherung, 8400);
  nahe(e.posten.pflegeversicherung, 2160);
  nahe(e.zve, 37740);
  assert.equal(e.posten.einkommensteuer, 6452);
  assert.equal(e.posten.soli, 0);
  assert.equal(e.posten.gewerbesteuer, 0);
  nahe(e.netto, 30988);
});

test('Hauptberuf: Mindest- und Höchstbemessung der Krankenversicherung', () => {
  // Mindestens 4130 / 3 je Monat = 16520 € im Jahr, auch bei 6000 € Gewinn.
  const klein = R.hauptberuf(6000, opt({ kinderlos: false }));
  nahe(klein.posten.krankenversicherung, 2891); // 16520 · 17,5 %
  nahe(klein.posten.pflegeversicherung, 594.72); // 16520 · 3,6 %
  assert.equal(klein.posten.einkommensteuer, 0);
  nahe(klein.netto, 2514.28);
  // Höchstens 6375 · 12 = 76500 €.
  const gross = R.hauptberuf(120000, opt());
  nahe(gross.posten.krankenversicherung, 13387.5);
  nahe(gross.posten.pflegeversicherung, 3442.5);
});

test('Gewerbe: Steuer, Anrechnung und Kirchensteuer', () => {
  // (60000 − 24500) · 3,5 % = 1242,50, abgerundet 1242; Hebesatz 400 % = 4968
  assert.deepEqual(R.gewerbesteuer(60000, 400), { messbetrag: 1242, steuer: 4968 });
  assert.equal(R.gewerbesteuer(24500, 400).steuer, 0);
  // zvE = 60000 − 10080 − 2160 − 36 = 47724; tarifliche ESt 9695; Anrechnung 4968
  const e = R.hauptberuf(60000, opt({ gewerbe: true, kinderlos: false, kirche: 0.09 }));
  assert.equal(e.posten.einkommensteuer, 9695 - 4968);
  nahe(e.posten.kirchensteuer, 9695 * 0.09);
  nahe(e.netto, 60000 - (4727 + 872.55 + 4968 + 10500 + 2160));
});

test('Nebenberuf: nur die zusätzlichen Steuern', () => {
  // Gehalt 45000: RV 4185, ALV 585, KV 3937,50, PV 810
  // zvE = 45000 − 1430 − 4185 − 96 % von 3937,50 − 810 − 36 = 34759; ESt 5550
  const o = opt({ kinderlos: false });
  const job = R.gehaltRechnung(45000, o);
  nahe(job.zve, 34759);
  assert.equal(job.est, 5550);
  nahe(job.netto, 29932.5);
  // Mit 9000 € Gewinn: zvE 43759, ESt 8367
  const e = R.nebenberuf(9000, job, o);
  assert.equal(e.posten.einkommensteuer, 8367 - 5550);
  assert.equal(e.posten.krankenversicherung, 0);
  nahe(e.netto, 6183);
});

test('Gesamtbeispiel Hauptberuf', () => {
  const r = R.berechnen(haupt);
  // 52 − (25 + 10 + 10) / 5 = 43 Wochen; 25 · 43 = 1075 Stunden
  assert.equal(r.wochen, 43);
  assert.equal(r.jahresstunden, 1075);
  // Gewinn 46170: KV 8079,75; PV 2077,65; ESt 6012 → Netto 30000,60
  assert.equal(r.gewinn, 46170);
  assert.equal(r.posten.einkommensteuer, 6012);
  nahe(r.netto, 30000.6);
  assert.equal(r.umsatz, 46170 + 3600);
  assert.equal(r.stundensatz, 47); // 49770 / 1075 = 46,30, aufgerundet
  assert.equal(r.stundensatzBrutto, 55.93);
  assert.equal(r.kunden, 18); // 1075 / 60 = 17,9, aufgerundet
  assert.equal(r.kleinunternehmerMoeglich, false);
  assert.equal(r.voll, null);
  assert.ok(R.hauptberuf(r.gewinn - 1, opt()).netto < 30000);
});

test('Gesamtbeispiel Nebenberuf mit Vollerwerb', () => {
  const r = R.berechnen(neben);
  assert.equal(r.jahresstunden, 344); // 8 · 43
  assert.ok(r.netto >= 6000 && r.netto < 6001, String(r.netto));
  assert.equal(r.umsatz, r.gewinn + 3600);
  assert.equal(r.stundensatz, Math.ceil(r.umsatz / 344));
  assert.equal(r.kunden, 6); // 344 / 60
  assert.equal(r.kleinunternehmerMoeglich, true);
  assert.equal(r.voll.netto, 2494); // 29932,50 / 12
  assert.equal(r.voll.nettoGeschaetzt, true);
  assert.ok(r.voll.umsatz > r.umsatz);
  assert.equal(r.voll.kunden, Math.ceil(r.voll.umsatz / (r.stundensatz * 60)));
  const eigen = R.berechnen(mit(neben, { nettoVoll: '3.000' }));
  assert.equal(eigen.voll.netto, 3000);
  assert.equal(eigen.voll.nettoGeschaetzt, false);
  assert.ok(eigen.voll.umsatz > r.voll.umsatz);
});

test('Mehr Ziel, Kosten, Vorsorge, Kirche oder kinderlos erhöhen den Stundensatz nie in die falsche Richtung', () => {
  const satz = (a) => R.berechnen(a).stundensatz;
  assert.ok(satz(mit(haupt, { netto: '3000' })) > satz(haupt));
  assert.ok(satz(mit(haupt, { kosten: '900' })) > satz(haupt));
  assert.ok(satz(mit(haupt, { vorsorge: '400' })) > satz(haupt));
  assert.ok(satz(mit(haupt, { kirche: '9' })) >= satz(haupt));
  assert.ok(satz(mit(haupt, { kinder: 'ja' })) <= satz(haupt));
  assert.ok(satz(mit(haupt, { taetigkeit: 'gewerbe' })) >= satz(haupt));
  assert.ok(satz(mit(haupt, { urlaub: '40' })) > satz(haupt));
});

test('Zahlen in deutscher und technischer Schreibweise', () => {
  const faelle = [['2500', 2500], ['2.500', 2500], ['2.500,50', 2500.5], ['2,9', 2.9], ['2.9', 2.9], [' 45.000 € ', 45000],
    ['1.234.567', 1234567], ['', null], ['abc', null], ['-5', null], ['1,2,3', null], [null, null]];
  for (const [ein, aus] of faelle) assert.equal(R.zahl(ein), aus, JSON.stringify(ein));
});

test('Unvollständige oder unsinnige Eingaben ergeben kein Ergebnis', () => {
  assert.equal(R.berechnen({ modus: 'haupt' }), null);
  assert.equal(R.berechnen(mit(haupt, { netto: '' })), null);
  assert.equal(R.berechnen(mit(haupt, { netto: '0' })), null);
  assert.equal(R.berechnen(mit(haupt, { abrechenbar: '200' })), null);
  assert.equal(R.berechnen(mit(haupt, { kinder: '' })), null);
  assert.equal(R.berechnen(mit(haupt, { kirche: 'toString' })), null);
  assert.equal(R.berechnen(mit(neben, { gehalt: '' })), null);
  // Selbst mit den höchsten erlaubten Werten bleiben Arbeitswochen übrig: 52 − 210 / 5.
  assert.equal(R.berechnen(mit(haupt, { urlaub: '100', krank: '100' })).wochen, 10);
  assert.deepEqual(R.eingaben(mit(haupt, { urlaub: '101' })).fehler, ['urlaub']);
  // Ein ungültiger Hebesatz stört Freiberufler nicht.
  assert.notEqual(R.berechnen(mit(haupt, { hebesatz: '5' })), null);
  assert.equal(R.berechnen(mit(haupt, { taetigkeit: 'gewerbe', hebesatz: '5' })), null);
});

test('Extreme, aber gültige Eingaben liefern endliche Zahlen', () => {
  const faelle = [
    mit(haupt, { netto: '50000', kosten: '100000', abrechenbar: '1', kundenstunden: '1', taetigkeit: 'gewerbe', hebesatz: '900', kirche: '9' }),
    mit(haupt, { netto: '1', kosten: '0', abrechenbar: '60', kundenstunden: '2000' }),
    mit(neben, { netto: '1', gehalt: '1', kosten: '0' }),
    mit(neben, { netto: '50000', gehalt: '2000000' })
  ];
  for (const a of faelle) {
    const r = R.berechnen(a);
    for (const n of [r.stundensatz, r.umsatz, r.abgaben, r.kunden, r.netto]) assert.ok(Number.isFinite(n), JSON.stringify(a));
    assert.ok(r.stundensatz >= 0 && r.kunden >= 1);
  }
});

test('Jede Quelle hat Titel, Status und Stand; amtliche Zahlen haben eine Adresse', () => {
  for (const [name, q] of Object.entries(W.quellen)) {
    assert.ok(q.titel && q.stand, name);
    assert.ok(['gesetz', 'beschlossen', 'entwurf', 'annahme'].includes(q.status), name);
    if (q.status !== 'annahme') assert.match(q.url, /^https:\/\//, name);
  }
  assert.equal(W.quellen.tarif2027.status, 'entwurf');
});

test('Das Rechenergebnis fließt in den 30-Tage-Plan ein', () => {
  const angaben = { ziel: 'mehr Ruhe', rolle: 'gf', stunden: '10', modus: 'haupt', kontakte: ['kollegen'], anzahl: '15' };
  const r = R.berechnen(haupt);
  const text = (plan) => plan.flatMap((w) => w.aufgaben.map((t) => t.text)).join('\n');
  const ohne = text(P.erstellen(angaben, null));
  const mitR = text(P.erstellen(angaben, r));
  assert.ok(!ohne.includes('€'));
  assert.match(mitR, /mindestens 47 € netto pro Stunde/);
  assert.match(mitR, /bis Sie 18 Kunden haben/);
  // Auch bei wenig Zeit geht die Preisaufgabe nicht verloren und das Budget bleibt eingehalten.
  for (const stunden of ['1', '2', '3', '5', '20', '60']) {
    const plan = P.erstellen(Object.assign({}, angaben, { stunden, modus: 'neben' }), r);
    for (const w of plan) assert.ok(w.minuten <= w.budget, `${stunden} h, Woche ${w.nr}`);
    assert.equal(plan.flatMap((w) => w.aufgaben).filter((t) => t.id === 'w1-preis').length, 1, `${stunden} h`);
  }
});
