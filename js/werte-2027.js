/*
 * KONFIGURATION: alle Zahlen des Rechners, jede mit Quelle, Stand und Status.
 *
 * Status:
 *   gesetz      gilt nach dem Stand des Abrufs für 2027
 *   beschlossen parlamentarisch beschlossen, Verkündung im Bundesgesetzblatt nicht geprüft
 *   entwurf     NOCH NICHT BESCHLOSSEN
 *   annahme     keine amtliche Zahl, sondern eine Annahme dieser App
 *
 * „ersatz: true“ heißt: Gesetzestext über eine nicht amtliche Sammlung gelesen,
 * weil gesetze-im-internet.de am Abruftag nicht erreichbar war.
 *
 * Nach Änderungen: npm test
 */
(function (root) {
  'use strict';

  var STAND = '22.12.2026';

  function q(titel, url, status, ersatz) {
    return { titel: titel, url: url, status: status, ersatz: !!ersatz, stand: STAND };
  }

  // Bundesgesetzblatt: amtliche Verkündung
  var BGBL_RECHENGROESSEN = 'https://www.recht.bund.de/bgbl/1/2026/387/VO.html';
  var BGBL_RV = 'https://www.recht.bund.de/bgbl/1/2026/375/VO.html';
  var IHK_KU = 'https://www.ihk-muenchen.de/ratgeber/steuern/umsatzsteuer/kleinunternehmerregelung/';
  var BMG_BEITRAEGE = 'https://www.bundesgesundheitsministerium.de/beitraege';
  var BMG_ZUSATZ = 'https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt';
  var AOK_2027 = 'https://www.aok.de/fk/jahreswechsel/sv-beitraege-2027/';
  var BR_ESTRG = 'https://www.bundesrat.de/drs.html?id=507-26';

  var QUELLEN = {
    tarif2027: q('Entwurf Einkommensteuerreformgesetz 2027 (BR-Drucksache 507/26)', BR_ESTRG, 'entwurf'),
    tarif2026: q('§ 32a EStG (Tarif ab 2026)', 'https://dejure.org/gesetze/EStG/32a.html', 'gesetz', true),
    soli: q('§§ 3 und 4 Solidaritätszuschlaggesetz', 'https://www.buzer.de/s1.htm?a=3&g=SolZG', 'gesetz', true),
    kirche: q('Kirchensteuersätze laut Kirchen (keine staatliche Quelle)', 'https://www.kirchenfinanzen.de/kirchensteuer/kirchensteuerhebesatz.html', 'gesetz', true),
    anPauschbetrag: q('Arbeitnehmer-Pauschbetrag laut Entwurf (BR-Drucksache 507/26); bisher 1.230 €', BR_ESTRG, 'entwurf'),
    saPauschbetrag: q('§ 10c EStG', 'https://www.buzer.de/s1.htm?a=10c&g=EStG', 'gesetz', true),
    vorsorge: q('§ 10 Abs. 1 Nr. 3 EStG (4 % Kürzung bei Krankengeldanspruch)', 'https://dejure.org/gesetze/EStG/10.html', 'gesetz', true),
    bbgKv: q('Beitragsbemessungsgrenze Kranken- und Pflegeversicherung 2027 (BGBl. 2026 I Nr. 387)', BGBL_RECHENGROESSEN, 'gesetz'),
    bbgRv: q('Beitragsbemessungsgrenze Renten- und Arbeitslosenversicherung 2027 (BGBl. 2026 I Nr. 387)', BGBL_RECHENGROESSEN, 'gesetz'),
    bezugsgroesse: q('Bezugsgröße 2027 (BGBl. 2026 I Nr. 387)', BGBL_RECHENGROESSEN, 'gesetz'),
    mindest: q('§ 240 Abs. 4 SGB V: Mindestbemessung = Bezugsgröße ÷ 3 je Monat', 'https://www.buzer.de/s1.htm?a=240&g=SGB+V', 'gesetz', true),
    kv: q('Allgemeiner Beitragssatz der Krankenversicherung', BMG_BEITRAEGE, 'gesetz'),
    zusatz: q('Durchschnittlicher Zusatzbeitrag 2027 (Ihre Kasse kann abweichen)', BMG_ZUSATZ, 'gesetz'),
    pv: q('Beitragssatz Pflegeversicherung', AOK_2027, 'gesetz'),
    pvKinderlos: q('Zuschlag für Kinderlose 2027: 0,9 % laut Pflegeneuordnungsgesetz; bis BGBl. 2026 I Nr. 412 nicht verkündet, bisher 0,6 %', AOK_2027, 'beschlossen'),
    rv: q('Beitragssatz Rentenversicherung 2027 (BGBl. 2026 I Nr. 375)', BGBL_RV, 'gesetz'),
    alv: q('Beitragssatz Arbeitslosenversicherung 2027', AOK_2027, 'gesetz'),
    gewstFreibetrag: q('§ 11 GewStG: Freibetrag und Messzahl', 'https://www.buzer.de/s1.htm?a=11&g=GewStG', 'gesetz', true),
    gewstHebesatz: q('§ 16 GewStG: Mindesthebesatz 280 %', 'https://www.buzer.de/s1.htm?a=16&g=GewStG', 'gesetz', true),
    gewstAnrechnung: q('§ 35 EStG: Anrechnung bis zum Vierfachen des Messbetrags', 'https://www.buzer.de/s1.htm?a=35&g=EStG', 'gesetz', true),
    kleinunternehmer: q('§ 19 UStG: Kleinunternehmergrenzen', 'https://dejure.org/gesetze/UStG/19.html', 'gesetz', true),
    kuGruendung: q('Kleinunternehmer im Gründungsjahr: Grenze 25.000 € (IHK München)', IHK_KU, 'gesetz', true),
    umsatzsteuer: q('§ 12 UStG: Regelsteuersatz', 'https://dejure.org/gesetze/UStG/12.html', 'gesetz', true),
    nebenberuf: q('§ 5 Abs. 5 SGB V: hauptberuflich selbstständig', 'https://www.buzer.de/s1.htm?a=5&g=SGB+V', 'gesetz', true),
    rvPflicht: q('§ 2 SGB VI: rentenversicherungspflichtige Selbstständige', 'https://www.buzer.de/s1.htm?a=2&g=SGB+VI', 'gesetz', true),
    annahmen: q('Annahmen dieser App: 10 Feiertage an Werktagen, Hebesatz 400 %, 25 Urlaubs- und 10 Krankheitstage, 25 abrechenbare Stunden im Vollerwerb', '', 'annahme')
  };

  // Einkommensteuertarif: Zone 2 = (y[0]*y + y[1])*y, Zone 3 = (z[0]*z + z[1])*z + z[2],
  // danach x*satz − abzug.
  var TARIF_2027 = {
    grundfreibetrag: 12564,
    ende2: 17799, y: [952.24, 1400],
    ende3: 70600, z: [170.74, 2397, 993.86],
    linear: [
      { bis: 249999, satz: 0.42, abzug: 11241.73 },
      { bis: 279999, satz: 0.45, abzug: 18741.70 },
      { bis: Infinity, satz: 0.47, abzug: 24341.68 }
    ]
  };

  var TARIF_2026 = {
    grundfreibetrag: 12348,
    ende2: 17799, y: [914.51, 1400],
    ende3: 69878, z: [173.10, 2397, 1034.87],
    linear: [
      { bis: 277825, satz: 0.42, abzug: 11135.63 },
      { bis: Infinity, satz: 0.45, abzug: 19470.38 }
    ]
  };

  var WERTE = {
    jahr: 2027,
    stand: STAND,
    tarif: TARIF_2027,
    tarifGeltendesRecht: TARIF_2026,
    soli: { satz: 0.055, milderung: 0.119, freigrenze: 20350 },
    kirchensteuer: { keine: 0, '8': 0.08, '9': 0.09 },
    arbeitnehmerPauschbetrag: 1430,
    arbeitnehmerPauschbetragGeltend: 1230,
    sonderausgabenPauschbetrag: 36,
    krankengeldKuerzung: 0.04,
    sozial: {
      bbgKvMonat: 6375,
      bbgRvMonat: 8850,
      bezugsgroesseMonat: 4130,
      kv: 0.146,
      zusatzbeitragProzent: 2.9,
      pv: 0.036,
      pvKinderlos: 0.009,
      rv: 0.186,
      alv: 0.026
    },
    gewerbesteuer: { freibetrag: 24500, messzahl: 0.035, mindestHebesatz: 280, anrechnungsfaktor: 4 },
    umsatzsteuer: { satz: 0.19, kuVorjahr: 25000, kuLaufend: 100000 },
    annahmen: {
      feiertage: 10,
      hebesatz: 400,
      urlaubstage: 25,
      krankheitstage: 10,
      stundenVollerwerb: 25,
      // Ab dieser Wochenstundenzahl neben dem Job weist die App auf die Einstufung hin.
      nebenStundenHinweis: 18
    },
    quellen: QUELLEN
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = WERTE;
  else root.Werte = WERTE;
})(this);
