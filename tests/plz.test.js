const test = require('node:test');
const assert = require('node:assert');
const PLZ = require('../js/plz.js');
const D = require('../js/plzdaten.js');
const R = require('../js/regionen.js');

const GERA = 'IHK Ostthüringen zu Gera';
const EMSLAND = 'Handwerkskammer Osnabrück-Emsland-Grafschaft Bentheim';

test('401 Kreise, jeder mit IHK und Handwerkskammer', () => {
  const kreise = Object.keys(D.kreise);
  assert.equal(kreise.length, 401); // 400 laut Liste, dazu seit 2026 Hanau
  for (const code of kreise) {
    const einheiten = D.einheiten.filter((e) => e[0] === code);
    assert.ok(einheiten.length >= 1, D.kreise[code]);
    for (const [, ihk, hwk] of einheiten) {
      assert.ok(ihk.length >= 1 && ihk.every((n) => D.ihk[n]), D.kreise[code]);
      assert.ok(hwk.length >= 1 && hwk.every((n) => D.hwk[n]), D.kreise[code]);
    }
  }
});

test('Zwei Kammern derselben Art nur in den tatsächlich geteilten Kreisen', () => {
  const doppelt = (i) => [...new Set(D.einheiten.filter((e) => e[i].length > 1).map((e) => D.kreise[e[0]]))].sort();
  assert.deepEqual(doppelt(1), ['Salzlandkreis']);
  assert.deepEqual(doppelt(2), ['Landkreis Rostock', 'Salzlandkreis']);
});

test('Kammernamen passen zum Verzeichnis, jede mit Quelle', () => {
  const verzeichnis = (art) => R.laender.flatMap((l) => l[art].map((v) => v[0])).sort();
  assert.deepEqual([...D.ihk].sort(), verzeichnis('ihk'));
  assert.deepEqual([...D.hwk].sort(), verzeichnis('hwk'));
  for (const name of D.ihk.concat(D.hwk)) assert.match(D.quellen[name][0], /^https:\/\//, name);
  for (const name of D.ihk.concat(D.hwk)) assert.equal(D.quellen[name][1], 1, name);
});

test('Jede Postleitzahl ist fünfstellig und steht nur einmal in der Liste', () => {
  const alle = D.plz.flatMap(([, liste]) => liste.match(/.{5}/g));
  assert.equal(alle.length, new Set(alle).size);
  assert.ok(alle.length > 8000, String(alle.length));
  assert.ok(alle.every((p) => /^\d{5}$/.test(p)));
});

// Postleitzahl, IHK, Handwerkskammer
const STICHPROBEN = [
  ['26871', 'IHK für Ostfriesland und Papenburg', EMSLAND], // Stadt Papenburg
  ['49716', 'IHK Osnabrück - Emsland - Grafschaft Bentheim', EMSLAND], // übriges Emsland
  ['50667', 'IHK zu Köln', 'Handwerkskammer zu Köln'],
  ['80331', 'IHK für München und Oberbayern', 'Handwerkskammer für München und Oberbayern'],
  ['20095', 'Handelskammer Hamburg', 'Handwerkskammer Hamburg'],
  ['28195', 'Handelskammer Bremen - IHK für Bremen und Bremerhaven', 'Handwerkskammer Bremen'],
  ['10115', 'IHK zu Berlin', 'Handwerkskammer Berlin'],
  ['35390', 'IHK Gießen-Friedberg', 'Handwerkskammer Wiesbaden'],
  ['65760', 'IHK Frankfurt am Main', 'Handwerkskammer Frankfurt-Rhein-Main'],
  ['58300', 'Südwestfälische IHK zu Hagen', 'Handwerkskammer Dortmund'], // Wetter
  ['58452', 'IHK Mittleres Ruhrgebiet', 'Handwerkskammer Dortmund'], // Witten, gleicher Kreis
  ['21335', 'IHK Lüneburg-Wolfsburg', 'Handwerkskammer Braunschweig-Lüneburg-Stade'],
  ['54290', 'IHK Trier', 'Handwerkskammer Trier'],
  ['04109', 'IHK zu Leipzig', 'Handwerkskammer zu Leipzig'],
  ['18055', 'IHK zu Rostock', 'Handwerkskammer Ostmecklenburg-Vorpommern'],
  ['07545', GERA, 'Handwerkskammer für Ostthüringen'],
  ['89073', 'IHK Ulm', 'Handwerkskammer Ulm'],
  ['79098', 'IHK Südlicher Oberrhein', 'Handwerkskammer Freiburg'],
  ['66111', 'IHK des Saarlandes', 'Handwerkskammer des Saarlandes']
];

test('Stichproben', () => {
  for (const [plz, ihk, hwk] of STICHPROBEN) {
    const treffer = PLZ.suchen(D, plz);
    assert.equal(treffer.length, 1, plz);
    assert.deepEqual(treffer[0].ihk, [ihk], plz);
    assert.deepEqual(treffer[0].hwk, [hwk], plz);
  }
});

test('Hessen: Gemeinden, die vom Kammerbezirk ihres Kreises abweichen', () => {
  const ihk = (plz) => PLZ.suchen(D, plz).flatMap((t) => t.ihk);
  // Wettenberg, Biebertal, Breidenbach, Dautphetal
  for (const plz of ['35435', '35444', '35236', '35232']) assert.deepEqual(ihk(plz), ['IHK Lahn-Dill'], plz);
  // Amöneburg und Cölbe
  for (const plz of ['35287', '35091']) assert.deepEqual(ihk(plz), ['IHK Kassel-Marburg'], plz);
});

test('Hanau ist seit 2026 eine kreisfreie Stadt', () => {
  const [t] = PLZ.suchen(D, '63450');
  assert.equal(t.kreis, 'Stadt Hanau');
  assert.deepEqual(t.ihk, ['IHK Hanau-Gelnhausen-Schlüchtern']);
  assert.deepEqual(t.hwk, ['Handwerkskammer Wiesbaden']);
});

test('Geteilter Kreis: Salzlandkreis zeigt beide Kammern je Art', () => {
  const [t] = PLZ.suchen(D, '06449');
  assert.equal(t.kreis, 'Salzlandkreis');
  assert.equal(t.land, 'st');
  assert.deepEqual([...t.ihk].sort(), ['IHK Halle-Dessau', 'IHK Magdeburg']);
  assert.deepEqual([...t.hwk].sort(), ['Handwerkskammer Halle (Saale)', 'Handwerkskammer Magdeburg']);
});

test('Postleitzahl in mehreren Gebieten: alle werden genannt', () => {
  const treffer = PLZ.suchen(D, '27568');
  assert.deepEqual(treffer.map((t) => t.kreis), ['Stadt Bremerhaven', 'Stadt Bremen']);
});

test('Unbekannte oder unvollständige Eingaben ergeben nichts', () => {
  for (const plz of ['', '2687', '268711', '00000', 'abcde', null]) assert.deepEqual(PLZ.suchen(D, plz), [], String(plz));
});
