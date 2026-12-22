/*
 * Förderung, die in Frage kommt. Jede Zahl stammt aus den unten genannten Quellen (abgerufen am 22.12.2026).
 * Nichts davon ist eine Zusage; auf keine dieser Förderungen besteht hier ein Rechtsanspruch.
 */
(function (global) {
  'use strict';

  var STAND = '22.12.2026';
  var QUELLEN = {
    gruendungszuschuss: ['Bundesagentur für Arbeit', 'https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/gruendungszuschuss-beantragen'],
    richtlinie: ['Förderrichtlinie vom 15.10.2026', 'https://www.bafa.de/SharedDocs/Downloads/DE/Wirtschaft/unb_foerderrichtlinie_kmu_261015.pdf?__blob=publicationFile&v=2'],
    merkblatt: ['Merkblatt des BAFA', 'https://www.bafa.de/SharedDocs/Downloads/DE/Wirtschaft/unb_flyer_ab_01_01_2027.pdf?__blob=publicationFile&v=4']
  };

  // Richtlinie Nr. 5.2
  var HOCH = { satz: 80, hoechstens: 2800 };
  var NIEDRIG = { satz: 50, hoechstens: 1750 };
  var KOSTEN_HOECHSTENS = 3500;

  var NEUE_LAENDER = { '12': 1, '13': 1, '14': 1, '15': 1, '16': 1 };
  // Die Richtlinie nennt die Regionen nur beim Namen. Die Kreise entsprechen den statistischen
  // Regionen (NUTS 2) DED5 Leipzig, DE93 Lüneburg und DEB2 Trier.
  var LEIPZIG = ['14713', '14729', '14730'];
  var LUENEBURG = ['03351', '03352', '03353', '03354', '03355', '03356', '03357', '03358', '03359', '03360', '03361'];
  var TRIER = ['07211', '07231', '07232', '07233', '07235'];
  var LAND = { sh: '01', hh: '02', ni: '03', hb: '04', nw: '05', he: '06', rp: '07', bw: '08', by: '09', sl: '10', be: '11', bb: '12', mv: '13', sn: '14', st: '15', th: '16' };
  // Länder, in denen innerhalb des Landes verschiedene Sätze gelten
  var GEMISCHT = { ni: 1, rp: 1, sn: 1 };

  /** BAFA-Satz für einen Kreis (fünfstelliger amtlicher Schlüssel). */
  function satzFuerKreis(code) {
    var land = code.slice(0, 2);
    if (LUENEBURG.indexOf(code) >= 0 || TRIER.indexOf(code) >= 0) return HOCH;
    if (NEUE_LAENDER[land] && LEIPZIG.indexOf(code) < 0) return HOCH;
    return NIEDRIG;
  }

  /** Alle Sätze, die nach den Angaben in Frage kommen: aus den Kreisen, sonst aus dem Bundesland. */
  function saetze(kreise, land) {
    var liste;
    if (kreise.length) liste = kreise.map(satzFuerKreis);
    else if (LAND[land] && !GEMISCHT[land]) liste = [satzFuerKreis(LAND[land] + '000')];
    else liste = [HOCH, NIEDRIG];
    return liste.filter(function (s, i) { return liste.indexOf(s) === i; });
  }

  var Foerderung = {
    STAND: STAND, QUELLEN: QUELLEN, KOSTEN_HOECHSTENS: KOSTEN_HOECHSTENS, HOCH: HOCH, NIEDRIG: NIEDRIG,
    satzFuerKreis: satzFuerKreis, saetze: saetze
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Foerderung;
  else global.Foerderung = Foerderung;
})(this);
