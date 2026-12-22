/* Postleitzahl nachschlagen. Die Daten (js/plzdaten.js) werden erst bei Bedarf von dieser Website geladen;
   die eingegebene Postleitzahl verlässt den Browser nicht. */
(function (global) {
  'use strict';

  var LAND = {
    '01': 'sh', '02': 'hh', '03': 'ni', '04': 'hb', '05': 'nw', '06': 'he', '07': 'rp', '08': 'bw',
    '09': 'by', '10': 'sl', '11': 'be', '12': 'bb', '13': 'mv', '14': 'sn', '15': 'st', '16': 'th'
  };
  var warteschlange = null;

  /** Alle Gebiete, in die die Postleitzahl reicht; das mit den meisten Straßen zuerst. */
  function suchen(daten, plz) {
    if (!/^\d{5}$/.test(plz)) return [];
    for (var g = 0; g < daten.plz.length; g += 1) {
      var liste = daten.plz[g][1];
      for (var i = 0; i < liste.length; i += 5) {
        if (liste.substr(i, 5) !== plz) continue;
        return daten.plz[g][0].map(function (nr) {
          var e = daten.einheiten[nr];
          return {
            code: e[0],
            kreis: daten.kreise[e[0]],
            land: LAND[e[0].slice(0, 2)],
            ihk: e[1].map(function (n) { return daten.ihk[n]; }),
            hwk: e[2].map(function (n) { return daten.hwk[n]; })
          };
        });
      }
    }
    return [];
  }

  /** Ruft fertig(daten) auf, bei einem Ladefehler fertig(null). Eine Content-Security-Policy ohne
      connect-src verbietet fetch, deshalb ein eigenes Skript-Element. */
  function laden(fertig) {
    if (global.PLZDATEN) { fertig(global.PLZDATEN); return; }
    if (warteschlange) { warteschlange.push(fertig); return; }
    warteschlange = [fertig];
    var skript = global.document.createElement('script');
    function melden() {
      var offen = warteschlange;
      warteschlange = null;
      offen.forEach(function (f) { f(global.PLZDATEN || null); });
    }
    skript.src = 'js/plzdaten.js';
    skript.onload = melden;
    skript.onerror = function () { skript.remove(); melden(); };
    global.document.head.appendChild(skript);
  }

  var PLZ = { suchen: suchen, laden: laden };
  if (typeof module !== 'undefined' && module.exports) module.exports = PLZ;
  else global.PLZ = PLZ;
})(this);
