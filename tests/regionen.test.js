const test = require('node:test');
const assert = require('node:assert');
const R = require('../js/regionen.js');

test('16 Bundesländer mit Kammern und Förderbank', () => {
  assert.equal(R.laender.length, 16);
  assert.equal(new Set(R.laender.map((l) => l.id)).size, 16);
  for (const l of R.laender) {
    assert.ok(l.ihk.length >= 1, l.name);
    assert.ok(l.hwk.length >= 1, l.name);
    assert.equal(l.foerderbank.length, 2, l.name);
  }
});

test('Anzahl der Kammern entspricht den Verzeichnissen', () => {
  assert.equal(R.laender.reduce((n, l) => n + l.ihk.length, 0), 79);
  assert.equal(R.laender.reduce((n, l) => n + l.hwk.length, 0), 53);
});

test('Jeder Eintrag hat Namen und eine https-Adresse', () => {
  const eintraege = [];
  for (const l of R.laender) {
    for (const v of l.ihk.concat(l.hwk)) eintraege.push([v[0], v[2]]);
    eintraege.push(l.foerderbank);
    if (l.portal) eintraege.push(l.portal);
  }
  for (const v of R.bund) eintraege.push([v[0], v[1]]);
  for (const l of R.ausland) for (const v of l.stellen) eintraege.push([v[0], v[1]]);
  for (const [name, url] of eintraege) {
    assert.ok(name && name.length > 1);
    assert.match(url, /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/, name);
  }
});

test('Stichproben', () => {
  const nw = R.laender.find((l) => l.id === 'nw');
  assert.ok(nw.ihk.some((v) => v[1] === 'Köln'));
  assert.ok(nw.hwk.some((v) => v[1] === 'Köln'));
  assert.equal(R.laender.find((l) => l.id === 'by').foerderbank[0], 'LfA Förderbank Bayern');
});
