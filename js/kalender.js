/* Erzeugt im Browser eine Kalenderdatei (iCalendar, RFC 5545) mit den vier Wochen des Plans. */
(function (global) {
  'use strict';

  // Erster Tag jeder Woche, gezählt ab dem Startdatum
  var VERSATZ = [0, 7, 14, 21];

  function maskieren(text) {
    return String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function oktette(zeichen) {
    var c = zeichen.codePointAt(0);
    return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }

  /** Zeilen dürfen höchstens 75 Oktette lang sein; Folgezeilen beginnen mit einem Leerzeichen. */
  function falten(zeile) {
    var teile = [''];
    var laenge = 0;
    Array.from(zeile).forEach(function (z) {
      if (laenge + oktette(z) > 75) {
        teile.push(' ');
        laenge = 1;
      }
      teile[teile.length - 1] += z;
      laenge += oktette(z);
    });
    return teile.join('\r\n');
  }

  /** Liefert das Datum JJJJ-MM-TT plus tage als JJJJMMTT, sonst null. */
  function tag(iso, tage) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3] || +m[1] < 2000) return null;
    d.setUTCDate(d.getUTCDate() + tage);
    return d.toISOString().slice(0, 10).replace(/-/g, '');
  }

  /**
   * wochen wie aus Plan.erstellen, start als JJJJ-MM-TT, jetzt als Date.
   * Je Woche ein ganztägiger Termin am ersten Tag. Liefert null bei ungültigem Datum.
   */
  function erstellen(wochen, start, jetzt) {
    if (!tag(start, 0)) return null;
    var stempel = jetzt.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var zeilen = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Erste-10-Kunden-Planer//DE', 'CALSCALE:GREGORIAN'];
    wochen.forEach(function (w, i) {
      var aufgaben = w.aufgaben.map(function (t) { return '• ' + t.text; }).join('\n');
      zeilen.push('BEGIN:VEVENT',
        'UID:woche' + w.nr + '-' + tag(start, 0) + '-' + stempel + '@erste-10-kunden-planer',
        'DTSTAMP:' + stempel,
        'DTSTART;VALUE=DATE:' + tag(start, VERSATZ[i]),
        'DTEND;VALUE=DATE:' + tag(start, VERSATZ[i] + 1),
        'SUMMARY:' + maskieren('Woche ' + w.nr + ': ' + w.titel),
        'DESCRIPTION:' + maskieren(w.tage + '\n' + aufgaben),
        'TRANSP:TRANSPARENT',
        'END:VEVENT');
    });
    zeilen.push('END:VCALENDAR');
    return zeilen.map(falten).join('\r\n') + '\r\n';
  }

  var Kalender = { erstellen: erstellen, falten: falten };
  if (typeof module !== 'undefined' && module.exports) module.exports = Kalender;
  else global.Kalender = Kalender;
})(this);
