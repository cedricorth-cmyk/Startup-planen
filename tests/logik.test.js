'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../js/texte.js');
const P = require('../js/plan.js');

const basis = {
  angebot: 'Websites für Handwerksbetriebe',
  problem: 'Anfragen gehen im Alltag unter',
  ziel: 'mehr passende Anfragen',
  branche: 'handwerk', brancheEigen: '', groesse: 'mikro', region: 'lokal', ort: 'Köln',
  rolle: 'gf', rolleEigen: '', stunden: '6', modus: 'neben',
  kontakte: ['kollegen', 'privat'], anzahl: '15', name: 'Alex Beispiel'
};
const mit = (aenderung) => Object.assign({}, basis, aenderung);

const UNGEWOEHNLICH = [
  'Ich baue Websites.', 'wir machen IT!!!', '„Alles aus einer Hand“', 'a', 'KI', '1:1-Coaching',
  'Beratung (Recht & Steuern)', 'Wer findet uns eigentlich?', '<script>alert(1)</script>',
  'Zeile eins\nZeile zwei', '   viele    Leerzeichen   ', '😀 Design 👨‍👩‍👧', 'Ärger mit Ümlauten ß',
  'x'.repeat(500), 'Donaudampfschifffahrtsgesellschaftskapitänsmützenberatung'.repeat(4), '"""', '...', ''
];

test('Positionierungssatz im Beispiel', () => {
  assert.equal(T.positionierung(basis),
    'Ich helfe kleinen Handwerksbetrieben im Raum Köln, das Ziel „mehr passende Anfragen“ zu erreichen, ' +
    'indem ich Folgendes anbiete: Websites für Handwerksbetriebe.');
});

test('Zielgruppe wird für jede Branche und Größe korrekt gebeugt', () => {
  assert.equal(T.zielgruppe(mit({ groesse: 'solo' }), 'dat'), 'Solo-Selbstständigen aus dem Handwerk');
  assert.equal(T.zielgruppe(mit({ groesse: 'solo' }), 'akk'), 'Solo-Selbstständige aus dem Handwerk');
  assert.equal(T.zielgruppe(mit({ groesse: 'mikro' }), 'akk'), 'kleine Handwerksbetriebe');
  assert.equal(T.zielgruppe(mit({ branche: 'andere', brancheEigen: 'Weinbau', groesse: 'mikro' }), 'dat'),
    'kleinen Unternehmen aus der Branche „Weinbau“');
  assert.equal(T.zielgruppe(mit({ branche: 'andere', brancheEigen: 'Weinbau', groesse: 'solo' }), 'dat'),
    'Solo-Selbstständigen aus der Branche „Weinbau“');
  for (const branche of Object.keys(T.BRANCHEN)) {
    for (const groesse of Object.keys(T.GROESSEN)) {
      for (const fall of ['dat', 'akk']) {
        const s = T.zielgruppe(mit({ branche, groesse, brancheEigen: 'Weinbau' }), fall);
        assert.ok(s.length > 3 && !/undefined| {2}|^\s|\s$/.test(s), `${branche}/${groesse}/${fall}: ${s}`);
      }
    }
  }
});

test('Region: Vorsilben werden nicht doppelt ausgegeben', () => {
  for (const ort of ['Köln', 'Raum Köln', 'im Raum Köln', 'in Köln']) {
    assert.equal(T.regionPhrase(mit({ ort })), ' im Raum Köln');
  }
  assert.equal(T.regionPhrase(mit({ ort: '' })), ' in meiner Region');
  assert.equal(T.regionPhrase(mit({ region: 'online' })), '');
});

test('Freitext wird gesäubert', () => {
  assert.equal(T.saeubern('  „Webdesign“!!! '), 'Webdesign');
  assert.equal(T.saeubern('a\n\tb'), 'a b');
  assert.equal(T.saeubern('?!.'), '');
  assert.equal(T.saeubern(null), '');
  assert.equal(T.laenge(T.saeubern('wort '.repeat(100), 70)) <= 70, true);
  assert.equal(T.saeubern('Design 👨‍👩‍👧'), 'Design 👨‍👩‍👧');
});

test('Ungewöhnliche Eingaben ergeben saubere Texte', () => {
  for (const eingabe of UNGEWOEHNLICH) {
    const a = mit({ angebot: eingabe, problem: eingabe, ziel: eingabe, ort: eingabe, name: eingabe,
      branche: 'andere', brancheEigen: eingabe, rolle: 'andere', rolleEigen: eingabe });
    const texte = [
      T.positionierung(a),
      T.nachrichtBekannte(a, 'du'), T.nachrichtBekannte(a, 'sie'),
      T.nachrichtAnfrage(a, 200), T.nachrichtAnfrage(a, 300),
      T.nachrichtNachfassen(a, 'du'), T.nachrichtNachfassen(a, 'sie'),
      JSON.stringify(T.fundorte(a)), JSON.stringify(P.erstellen(a))
    ];
    for (const t of texte) {
      assert.ok(!/undefined|NaN|\[object|null,/.test(t), `${eingabe.slice(0, 30)} → ${t}`);
      assert.ok(!/„“|„\s|\s“|\.\.“|[!?.]“\./.test(t), `Anführungszeichen/Satzzeichen: ${t}`);
    }
    const satz = T.positionierung(a);
    assert.equal((satz.match(/„/g) || []).length, (satz.match(/“/g) || []).length, satz);
    assert.ok(/[^.]\.$/.test(satz), satz);
  }
});

test('LinkedIn-Anfrage passt auch mit Namen ins Limit', () => {
  const werte = UNGEWOEHNLICH.concat(['y'.repeat(70), 'sehr lange Branchenbezeichnung ohne Ende und Ziel']);
  for (const eingabe of werte) {
    for (const branche of Object.keys(T.BRANCHEN)) {
      for (const groesse of Object.keys(T.GROESSEN)) {
        for (const limit of [200, 300]) {
          const t = T.nachrichtAnfrage(mit({ ziel: eingabe, name: eingabe, ort: eingabe, brancheEigen: eingabe, branche, groesse }), limit);
          const mitName = t.replace('[Name]', 'N'.repeat(T.NAME_PLATZ));
          assert.ok(T.laenge(mitName) <= limit, `${T.laenge(mitName)} > ${limit}: ${t}`);
        }
      }
    }
  }
});

test('Die Anfrage nutzt das höhere Limit für mehr Inhalt', () => {
  assert.ok(T.nachrichtAnfrage(basis, 300).length > T.nachrichtAnfrage(basis, 200).length);
  assert.match(T.nachrichtAnfrage(basis, 200), /mehr passende Anfragen/);
});

test('Fundorte passen zu Branche, Region und Kontakten', () => {
  const titel = T.fundorte(basis).map((f) => f.titel);
  assert.ok(titel.includes('Handwerkskammer und Innungen'));
  assert.ok(titel.includes('Wirtschaftsförderung und Gewerbeverein'));
  assert.ok(titel.includes('Ihr Netzwerk: Ehemalige Kolleginnen und Kollegen'));
  assert.ok(T.fundorte(mit({ kontakte: ['keine'] })).every((f) => !f.titel.startsWith('Ihr Netzwerk')));
});

test('Stunden werden geprüft', () => {
  assert.equal(P.stundenZahl('2,5'), 2.5);
  assert.equal(P.stundenZahl(' 10 '), 10);
  for (const falsch of ['', '0', '0,5', '61', 'viel', '-3']) assert.equal(P.stundenZahl(falsch), null, falsch);
});

test('Jede Woche bleibt im Zeitbudget und hat Aufgaben', () => {
  for (let stunden = 1; stunden <= 60; stunden += 0.5) {
    for (const modus of ['haupt', 'neben']) {
      for (const [kontakte, anzahl] of [[['kollegen'], '30'], [['keine'], '0']]) {
        const plan = P.erstellen(mit({ stunden: String(stunden), modus, kontakte, anzahl }));
        assert.equal(plan.length, 4);
        const ids = new Set();
        for (const woche of plan) {
          assert.ok(woche.aufgaben.length >= 1, `keine Aufgaben: Woche ${woche.nr}, ${stunden} Std.`);
          assert.ok(woche.minuten <= stunden * 60, `Woche ${woche.nr}: ${woche.minuten} Min. > ${stunden} Std.`);
          for (const t of woche.aufgaben) {
            assert.ok(!ids.has(t.id), `doppelte ID ${t.id}`);
            ids.add(t.id);
            assert.ok(t.id && t.minuten > 0 && t.text && !t.text.includes('{n}'));
          }
        }
      }
    }
  }
});

test('Das LinkedIn-Profil kommt bei jedem Zeitbudget vor den Kontaktanfragen dran', () => {
  for (let stunden = 1; stunden <= 60; stunden += 0.5) {
    for (const kontakte of [['kollegen'], ['keine']]) {
      for (const modus of ['haupt', 'neben']) {
        const plan = P.erstellen(mit({ stunden: String(stunden), kontakte, modus }));
        assert.ok([plan[0], plan[1]].some((w) => w.aufgaben.some((t) => t.id === 'w1-profil')), `${stunden} Std.`);
      }
    }
  }
});

test('Mehr Zeit bedeutet mehr eingeplante Arbeit', () => {
  const summe = (h) => P.erstellen(mit({ stunden: String(h) })).reduce((s, w) => s + w.minuten, 0);
  assert.ok(summe(2) < summe(5));
  assert.ok(summe(5) < summe(15));
});

test('Arbeitsvertrag nur bei Nebenerwerb, ohne Kontakte kein Anschreiben Bekannter', () => {
  const ids = (a) => P.erstellen(a).flatMap((w) => w.aufgaben.map((t) => t.id));
  assert.ok(ids(basis).includes('w1-vertrag'));
  assert.ok(!ids(mit({ modus: 'haupt' })).includes('w1-vertrag'));
  const ohne = ids(mit({ kontakte: ['keine'], anzahl: '0' }));
  assert.ok(ohne.includes('w1-orte') && !ohne.includes('w1-bekannte'));
  assert.ok(!ohne.includes('w2-nachhaken'));
});

test('Nicht mehr Anschreiben an Bekannte, als Personen genannt wurden', () => {
  for (const [anzahl, hoechstens] of [['5', 5], ['15', 15], ['50', 20]]) {
    const w1 = P.erstellen(mit({ anzahl, stunden: '40' }))[0];
    assert.equal(w1.aufgaben.find((t) => t.id === 'w1-bekannte').anzahl, hoechstens);
  }
});
