/*
 * Alles, was vom Datum abhängt, an einer Stelle. Die App kann nichts nachladen; deshalb steht hier,
 * ab wann sich eine Aussage ändert oder mit einem Prüfhinweis versehen wird.
 */
(function (global) {
  'use strict';

  var ABGERUFEN = '22.12.2026';

  // Zusammenschluss der Handwerkskammern (Verordnung vom 01.12.2026, wirksam zum 01.01.2027)
  var FUSION_AB = '2027-01-01';
  var FUSION_ALT = ['Handwerkskammer Braunschweig-Lüneburg-Stade', 'Handwerkskammer Hildesheim-Südniedersachsen'];
  var FUSION_NEU = 'Handwerkskammer Braunschweig-Hildesheim-Lüneburg-Stade';
  // Datenblatt der Kammer zum neuen Bezirk: 20 Landkreise und 3 kreisfreie Städte
  var FUSION_QUELLE = 'https://www.hwk-bls.de/downloads/datenblatt-bhls-22,2065.pdf';

  // Ab hier kann der am Abruftag offene Steuertarif 2027 beschlossen und geändert sein
  var TARIF_PRUEFEN_AB = '2027-02-01';
  // Ab hier gelten für den Rechner andere Jahreswerte
  var RECHNER_JAHR_VORBEI_AB = '2028-01-01';
  // Die BAFA-Richtlinie gilt vom 01.01.2027 längstens bis 31.12.2028
  var BAFA_AB = '2027-01-01';
  var BAFA_VORBEI_AB = '2029-01-01';
  // Ab hier gelten alle Förderangaben als alt
  var ANGABEN_ALT_AB = '2027-07-01';

  var STEUERRECHNER = ['Steuerrechner des Bundesfinanzministeriums', 'https://www.bmf-steuerrechner.de/'];

  /** Datum als JJJJ-MM-TT in der Zeit des Geräts. */
  function heute(datum) {
    var d = datum || new Date();
    function zwei(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + zwei(d.getMonth() + 1) + '-' + zwei(d.getDate());
  }

  function ab(grenze, tag) { return (tag || heute()) >= grenze; }

  function fusioniert(tag) { return ab(FUSION_AB, tag); }

  /** Kammernamen, wie sie am Tag heißen; zusammengeschlossene stehen nur einmal da. */
  function hwkNamen(namen, tag) {
    if (!fusioniert(tag)) return namen.slice();
    return namen
      .map(function (n) { return FUSION_ALT.indexOf(n) >= 0 ? FUSION_NEU : n; })
      .filter(function (n, i, alle) { return alle.indexOf(n) === i; });
  }

  /** Warnung über den Zahlen des Rechners, sonst null. tarifOffen: Werte stammen noch aus dem Entwurf. */
  function zahlenWarnung(tag, tarifOffen) {
    if (ab(RECHNER_JAHR_VORBEI_AB, tag)) {
      return 'Diese App rechnet mit Werten für 2027. Inzwischen gelten andere. Nutzen Sie das Ergebnis nur als grobe Orientierung.';
    }
    if (tarifOffen && ab(TARIF_PRUEFEN_AB, tag)) {
      return 'Diese Zahlen haben den Stand ' + ABGERUFEN + '. Der Steuertarif 2027 war damals noch offen und kann inzwischen anders beschlossen worden sein. Prüfen Sie die Einkommensteuer vor Entscheidungen nach.';
    }
    return null;
  }

  /** Satz zur Geltung der BAFA-Richtlinie; vorbei = die Beträge gelten nicht mehr. */
  function bafa(tag) {
    if (ab(BAFA_VORBEI_AB, tag)) {
      return { vorbei: true, text: 'Die Richtlinie, auf der unsere Angaben beruhten, galt längstens bis 31. Dezember 2028. Ob es eine Nachfolge gibt und was sie zahlt, erfahren Sie beim BAFA.' };
    }
    return {
      vorbei: false,
      text: (ab(BAFA_AB, tag) ? 'Richtlinie seit dem 1. Januar 2027' : 'Neue Richtlinie ab 1. Januar 2027') +
        ', längstens bis 31. Dezember 2028. Höchstens zwei Beratungen pro Jahr und fünf insgesamt. Kein Rechtsanspruch.'
    };
  }

  /** Hinweis für die Förderkarten, wenn der Stand alt ist. */
  function alterHinweis(tag) {
    return ab(ANGABEN_ALT_AB, tag)
      ? 'Diese Angaben sind vom ' + ABGERUFEN + '. Prüfen Sie Beträge und Bedingungen bei der jeweiligen Stelle.'
      : null;
  }

  var Stand = {
    ABGERUFEN: ABGERUFEN, FUSION_ALT: FUSION_ALT, FUSION_NEU: FUSION_NEU, FUSION_QUELLE: FUSION_QUELLE,
    STEUERRECHNER: STEUERRECHNER,
    heute: heute, fusioniert: fusioniert, hwkNamen: hwkNamen, zahlenWarnung: zahlenWarnung,
    bafa: bafa, alterHinweis: alterHinweis
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Stand;
  else global.Stand = Stand;
})(this);
