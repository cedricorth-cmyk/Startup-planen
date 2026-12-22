const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/foerderung.js');
const K = require('../js/kalender.js');

test('BAFA-Satz je Standort (Richtlinie Nr. 5.2)', () => {
  const faelle = {
    '05315': 50, // Köln
    '11000': 50, // Berlin
    '14713': 50, // Stadt Leipzig
    '14730': 50, // Nordsachsen (Region Leipzig)
    '14612': 80, // Dresden
    '16051': 80, // Erfurt
    '03355': 80, // Lüneburg
    '03101': 50, // Braunschweig
    '07211': 80, // Trier
    '07111': 50 // Koblenz
  };
  for (const [code, satz] of Object.entries(faelle)) assert.equal(F.satzFuerKreis(code).satz, satz, code);
  assert.equal(F.HOCH.hoechstens, F.KOSTEN_HOECHSTENS * 0.8);
  assert.equal(F.NIEDRIG.hoechstens, F.KOSTEN_HOECHSTENS * 0.5);
});

test('Ohne Postleitzahl: in gemischten Ländern beide Sätze', () => {
  const saetze = (land) => F.saetze([], land).map((s) => s.satz);
  assert.deepEqual(saetze('nw'), [50]);
  assert.deepEqual(saetze('th'), [80]);
  for (const land of ['ni', 'rp', 'sn', '']) assert.deepEqual(saetze(land), [80, 50], land);
});

const WOCHEN = [1, 2, 3, 4].map((nr) => ({
  nr, tage: 'Tag x', titel: 'Titel; mit, Zeichen', aufgaben: [{ text: 'Sehr lange Aufgabe mit Umlauten: ' + 'äöü '.repeat(40) }]
}));
const JETZT = new Date('2026-12-22T10:00:00Z');

test('Kalenderdatei: vier ganztägige Termine im Wochenabstand, auch über den Jahreswechsel', () => {
  const ics = K.erstellen(WOCHEN, '2026-12-28', JETZT);
  assert.deepEqual(ics.match(/DTSTART;VALUE=DATE:\d+/g).map((z) => z.slice(-8)), ['20261228', '20270104', '20270111', '20270118']);
  assert.deepEqual(ics.match(/DTEND;VALUE=DATE:\d+/g).map((z) => z.slice(-8)), ['20261229', '20270105', '20270112', '20270119']);
  assert.equal(new Set(ics.match(/UID:.*/g)).size, 4);
  assert.match(ics, /DTSTAMP:20261222T100000Z/);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
});

test('Kalenderdatei: Zeilen höchstens 75 Oktette, Sonderzeichen maskiert', () => {
  const ics = K.erstellen(WOCHEN, '2027-03-01', JETZT);
  for (const zeile of ics.split('\r\n')) assert.ok(Buffer.byteLength(zeile, 'utf8') <= 75, zeile);
  const entfaltet = ics.replace(/\r\n /g, '');
  assert.match(entfaltet, /SUMMARY:Woche 1: Titel\\; mit\\, Zeichen/);
  assert.match(entfaltet, /DESCRIPTION:Tag x\\n• Sehr lange Aufgabe mit Umlauten: (äöü ){40}/);
});

test('Kalenderdatei: ungültiges Datum ergibt null', () => {
  for (const d of ['', '2027-02-30', '27-01-01', '1999-01-01', 'morgen']) assert.equal(K.erstellen(WOCHEN, d, JETZT), null, d);
});
