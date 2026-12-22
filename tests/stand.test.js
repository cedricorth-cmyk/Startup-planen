const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/stand.js');
const R = require('../js/regionen.js');

test('Datum wird in der Zeit des Geräts gelesen', () => {
  assert.equal(S.heute(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(S.heute(new Date(2027, 0, 1, 0, 0)), '2027-01-01');
});

test('Die Handwerkskammern werden erst am 1.1.2027 zusammengelegt', () => {
  const beide = S.FUSION_ALT.concat('Handwerkskammer Hannover');
  assert.deepEqual(S.hwkNamen(beide, '2026-12-31'), beide);
  assert.deepEqual(S.hwkNamen(beide, '2027-01-01'), [S.FUSION_NEU, 'Handwerkskammer Hannover']);
  assert.deepEqual(S.hwkNamen([S.FUSION_ALT[1]], '2027-01-01'), [S.FUSION_NEU]);
  const namen = R.laender.find((l) => l.id === 'ni').hwk.map((v) => v[0]);
  for (const alt of S.FUSION_ALT) assert.ok(namen.includes(alt), alt);
});

test('Rechner warnt erst, wenn die Zahlen überholt sein können', () => {
  assert.equal(S.zahlenWarnung('2026-12-22', true), null);
  assert.equal(S.zahlenWarnung('2027-01-31', true), null);
  assert.match(S.zahlenWarnung('2027-02-01', true), /inzwischen anders beschlossen/);
  assert.equal(S.zahlenWarnung('2027-02-01', false), null); // beschlossener Tarif eingetragen
  assert.match(S.zahlenWarnung('2028-01-01', false), /nur als grobe Orientierung/);
});

test('BAFA-Richtlinie: vor, während und nach der Geltung', () => {
  assert.match(S.bafa('2026-12-31').text, /^Neue Richtlinie ab 1\. Januar 2027/);
  assert.match(S.bafa('2027-01-01').text, /^Richtlinie seit dem 1\. Januar 2027/);
  assert.equal(S.bafa('2028-12-31').vorbei, false);
  assert.equal(S.bafa('2029-01-01').vorbei, true);
});

test('Förderangaben gelten nach einem halben Jahr als prüfbedürftig', () => {
  assert.equal(S.alterHinweis('2027-06-30'), null);
  assert.match(S.alterHinweis('2027-07-01'), /22\.12\.2026/);
});
