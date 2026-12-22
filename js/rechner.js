/*
 * Stundensatz- und Nebenerwerbs-Rechner. Reine Funktionen, alle Zahlen aus werte-2027.js.
 * Es ist eine vereinfachte Schätzung, keine Steuerberechnung.
 *
 * Vereinfachungen: Einzelveranlagung, keine Kinderfreibeträge, gesetzlich versichert,
 * Gewinn = Einkommen aus der Selbstständigkeit, Altersvorsorge ohne Steuervorteil.
 */
(function (root) {
  'use strict';

  var node = typeof module !== 'undefined' && module.exports;
  var W = node ? require('./werte-2027.js') : root.Werte;

  // Eingabefelder mit erlaubtem Bereich. „vorgabe“ gilt, wenn das Feld leer ist.
  var FELDER = {
    netto: { min: 1, max: 50000 },
    kosten: { min: 0, max: 100000 },
    abrechenbar: { min: 1, max: 60 },
    kundenstunden: { min: 1, max: 2000 },
    urlaub: { min: 0, max: 100, vorgabe: W.annahmen.urlaubstage },
    krank: { min: 0, max: 100, vorgabe: W.annahmen.krankheitstage },
    vorsorge: { min: 0, max: 20000, vorgabe: 0 },
    zusatz: { min: 0, max: 8, vorgabe: W.sozial.zusatzbeitragProzent },
    hebesatz: { min: W.gewerbesteuer.mindestHebesatz, max: 900, vorgabe: W.annahmen.hebesatz },
    gehalt: { min: 1, max: 2000000 },
    nettoVoll: { min: 1, max: 50000, vorgabe: null }
  };

  /**
   * Liest Zahlen in deutscher und technischer Schreibweise:
   * „2.500“, „2500“, „2.500,50“, „2,9“, „2.9“. Liefert null, wenn es keine Zahl ist.
   */
  function zahl(wert) {
    if (typeof wert === 'number') return isFinite(wert) ? wert : null;
    var s = String(wert === null || wert === undefined ? '' : wert).replace(/[\s€%]/g, '');
    if (!s) return null;
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  }

  /** Geprüfter Wert eines Feldes oder null, wenn er fehlt bzw. außerhalb liegt. */
  function feld(name, wert) {
    var f = FELDER[name];
    if (String(wert === null || wert === undefined ? '' : wert).trim() === '') {
      return f.vorgabe === undefined ? null : f.vorgabe;
    }
    var n = zahl(wert);
    return n === null || n < f.min || n > f.max ? null : n;
  }

  function einkommensteuer(zve, tarif) {
    var t = tarif || W.tarif;
    var x = Math.floor(zve);
    var steuer = 0;
    if (x > t.grundfreibetrag) {
      if (x <= t.ende2) {
        var y = (x - t.grundfreibetrag) / 10000;
        steuer = (t.y[0] * y + t.y[1]) * y;
      } else if (x <= t.ende3) {
        var z = (x - t.ende2) / 10000;
        steuer = (t.z[0] * z + t.z[1]) * z + t.z[2];
      } else {
        for (var i = 0; i < t.linear.length; i++) {
          if (x <= t.linear[i].bis) {
            steuer = t.linear[i].satz * x - t.linear[i].abzug;
            break;
          }
        }
      }
    }
    // Kleiner Zuschlag gegen Rundungsfehler der Gleitkommarechnung.
    return Math.floor(steuer + 1e-7);
  }

  function solidaritaetszuschlag(est) {
    var s = W.soli;
    if (est <= s.freigrenze) return 0;
    var voll = est * s.satz;
    var mild = (est - s.freigrenze) * s.milderung;
    return Math.floor(Math.min(voll, mild) * 100 + 1e-7) / 100;
  }

  function begrenzen(wert, von, bis) {
    return Math.min(Math.max(wert, von), bis);
  }

  function gewerbesteuer(gewinn, hebesatz) {
    var g = W.gewerbesteuer;
    var ertrag = Math.floor(gewinn / 100) * 100;
    var messbetrag = Math.floor(Math.max(0, ertrag - g.freibetrag) * g.messzahl);
    return { messbetrag: messbetrag, steuer: messbetrag * hebesatz / 100 };
  }

  function pflegesatz(kinderlos) {
    return W.sozial.pv + (kinderlos ? W.sozial.pvKinderlos : 0);
  }

  /** Jahresrechnung bei hauptberuflicher Selbstständigkeit. */
  function hauptberuf(gewinn, o) {
    var s = W.sozial;
    var basis = begrenzen(gewinn / 12, s.bezugsgroesseMonat / 3, s.bbgKvMonat) * 12;
    var kv = basis * (s.kv + o.zusatz / 100);
    var pv = basis * pflegesatz(o.kinderlos);
    var gewst = o.gewerbe ? gewerbesteuer(gewinn, o.hebesatz) : { messbetrag: 0, steuer: 0 };
    var zve = Math.max(0, gewinn - kv * (1 - W.krankengeldKuerzung) - pv - W.sonderausgabenPauschbetrag);
    var tariflich = einkommensteuer(zve, o.tarif);
    var anrechnung = Math.min(gewst.messbetrag * W.gewerbesteuer.anrechnungsfaktor, gewst.steuer, tariflich);
    var est = tariflich - anrechnung;
    var soli = solidaritaetszuschlag(est);
    // Für die Kirchensteuer zählt die Steuer ohne Gewerbesteuer-Anrechnung (§ 51a Abs. 2 EStG).
    var kist = tariflich * o.kirche;
    var posten = {
      einkommensteuer: est,
      soli: soli,
      kirchensteuer: kist,
      gewerbesteuer: gewst.steuer,
      krankenversicherung: kv,
      pflegeversicherung: pv
    };
    var abgaben = summe(posten);
    return { gewinn: gewinn, zve: zve, posten: posten, abgaben: abgaben, netto: gewinn - abgaben };
  }

  /** Gehalt aus dem Hauptjob: Steuern und Arbeitnehmerbeiträge für ein Jahr. */
  function gehaltRechnung(brutto, o) {
    var s = W.sozial;
    var rvBasis = Math.min(brutto, s.bbgRvMonat * 12);
    var kvBasis = Math.min(brutto, s.bbgKvMonat * 12);
    var rv = rvBasis * s.rv / 2;
    var alv = rvBasis * s.alv / 2;
    var kv = kvBasis * (s.kv + o.zusatz / 100) / 2;
    var pv = kvBasis * (s.pv / 2 + (o.kinderlos ? s.pvKinderlos : 0));
    var pausch = o.anPauschbetrag;
    var einkuenfte = Math.max(0, brutto - pausch);
    var zve = Math.max(0, einkuenfte - rv - kv * (1 - W.krankengeldKuerzung) - pv - W.sonderausgabenPauschbetrag);
    var est = einkommensteuer(zve, o.tarif);
    var steuern = est + solidaritaetszuschlag(est) + est * o.kirche;
    return { einkuenfte: einkuenfte, zve: zve, est: est, steuern: steuern, netto: brutto - steuern - rv - alv - kv - pv };
  }

  /** Jahresrechnung für den Gewinn neben dem Job: nur die zusätzlichen Steuern. */
  function nebenberuf(gewinn, job, o) {
    var gewst = o.gewerbe ? gewerbesteuer(gewinn, o.hebesatz) : { messbetrag: 0, steuer: 0 };
    var tariflich = einkommensteuer(job.zve + gewinn, o.tarif);
    var anteil = gewinn > 0 ? gewinn / (gewinn + job.einkuenfte) : 0;
    var anrechnung = Math.min(gewst.messbetrag * W.gewerbesteuer.anrechnungsfaktor, gewst.steuer, tariflich * anteil);
    var est = tariflich - anrechnung;
    var posten = {
      einkommensteuer: est - job.est,
      soli: solidaritaetszuschlag(est) - solidaritaetszuschlag(job.est),
      kirchensteuer: (tariflich - job.est) * o.kirche,
      gewerbesteuer: gewst.steuer,
      krankenversicherung: 0,
      pflegeversicherung: 0
    };
    var abgaben = summe(posten);
    return { gewinn: gewinn, zve: job.zve + gewinn, posten: posten, abgaben: abgaben, netto: gewinn - abgaben };
  }

  function summe(posten) {
    return Object.keys(posten).reduce(function (s, k) { return s + posten[k]; }, 0);
  }

  /** Gewinn (auf 1 €), mit dem das Netto-Ziel gerade erreicht wird. */
  function gewinnFuer(zielNetto, rechne) {
    if (rechne(0).netto >= zielNetto) return rechne(0);
    var unten = 0;
    var oben = 10000000;
    while (oben - unten > 1) {
      var mitte = Math.floor((unten + oben) / 2);
      if (rechne(mitte).netto >= zielNetto) oben = mitte;
      else unten = mitte;
    }
    return rechne(oben);
  }

  function arbeitswochen(urlaub, krank) {
    return 52 - (urlaub + krank + W.annahmen.feiertage) / 5;
  }

  /**
   * Liest die Angaben. Liefert {werte, fehler}; fehler nennt die ungültigen Felder.
   */
  function eingaben(a) {
    var neben = a.modus === 'neben';
    var namen = ['netto', 'kosten', 'abrechenbar', 'kundenstunden', 'urlaub', 'krank', 'vorsorge', 'zusatz'];
    if (neben) namen.push('gehalt', 'nettoVoll');
    if (a.taetigkeit !== 'frei') namen.push('hebesatz');
    var werte = {};
    var fehler = [];
    namen.forEach(function (n) {
      var v = feld(n, a[n]);
      var freiwillig = FELDER[n].vorgabe === null && String(a[n] || '').trim() === '';
      if (v === null && !freiwillig) fehler.push(n);
      werte[n] = v;
    });
    if (['frei', 'gewerbe', 'unklar'].indexOf(a.taetigkeit) < 0) fehler.push('taetigkeit');
    if (!Object.prototype.hasOwnProperty.call(W.kirchensteuer, a.kirche)) fehler.push('kirche');
    if (a.kinder !== 'ja' && a.kinder !== 'nein') fehler.push('kinder');
    return { werte: werte, fehler: fehler };
  }

  function rechnung(a, werte, tarif, anPauschbetrag) {
    var neben = a.modus === 'neben';
    var o = {
      tarif: tarif,
      anPauschbetrag: anPauschbetrag,
      zusatz: werte.zusatz,
      hebesatz: werte.hebesatz,
      // „Weiß ich nicht“ rechnet vorsichtig mit Gewerbesteuer.
      gewerbe: a.taetigkeit !== 'frei',
      kirche: W.kirchensteuer[a.kirche],
      kinderlos: a.kinder === 'nein'
    };
    var wochen = arbeitswochen(werte.urlaub, werte.krank);
    var jahresstunden = werte.abrechenbar * wochen;
    var job = neben ? gehaltRechnung(werte.gehalt, o) : null;
    var ergebnis = gewinnFuer((werte.netto + werte.vorsorge) * 12, function (g) {
      return neben ? nebenberuf(g, job, o) : hauptberuf(g, o);
    });
    var umsatz = ergebnis.gewinn + werte.kosten * 12;
    var satz = Math.ceil(umsatz / jahresstunden - 1e-9);
    var kunden = Math.ceil(jahresstunden / werte.kundenstunden - 1e-9);

    var voll = null;
    var nettoVoll = null;
    if (neben) {
      nettoVoll = werte.nettoVoll !== null ? werte.nettoVoll : Math.round(job.netto / 12);
      var v = gewinnFuer((nettoVoll + werte.vorsorge) * 12, function (g) { return hauptberuf(g, o); });
      var vUmsatz = v.gewinn + werte.kosten * 12;
      voll = {
        netto: nettoVoll,
        nettoGeschaetzt: werte.nettoVoll === null,
        umsatz: vUmsatz,
        gewinn: v.gewinn,
        stundenProWoche: satz > 0 ? vUmsatz / satz / wochen : 0,
        kunden: satz > 0 ? Math.ceil(vUmsatz / (satz * werte.kundenstunden) - 1e-9) : 0,
        satzBeiVollzeit: Math.ceil(vUmsatz / (W.annahmen.stundenVollerwerb * wochen) - 1e-9)
      };
    }

    return {
      neben: neben,
      gewerbe: o.gewerbe,
      stundensatz: satz,
      stundensatzBrutto: Math.round(satz * (1 + W.umsatzsteuer.satz) * 100) / 100,
      umsatz: umsatz,
      gewinn: ergebnis.gewinn,
      kosten: werte.kosten * 12,
      posten: ergebnis.posten,
      abgaben: ergebnis.abgaben,
      netto: ergebnis.netto,
      vorsorge: werte.vorsorge * 12,
      wochen: wochen,
      jahresstunden: jahresstunden,
      abrechenbar: werte.abrechenbar,
      kunden: kunden,
      kleinunternehmerMoeglich: umsatz <= W.umsatzsteuer.kuVorjahr,
      voll: voll
    };
  }

  /** Vollständiges Ergebnis oder null, wenn Angaben fehlen. */
  function berechnen(a) {
    var e = eingaben(a);
    if (e.fehler.length || (a.modus !== 'haupt' && a.modus !== 'neben')) return null;
    var r = rechnung(a, e.werte, W.tarif, W.arbeitnehmerPauschbetrag);
    // Vergleich, falls die Steuerreform nicht (so) beschlossen wird.
    r.stundensatzGeltendesRecht = rechnung(a, e.werte, W.tarifGeltendesRecht, W.arbeitnehmerPauschbetragGeltend).stundensatz;
    return r;
  }

  var api = {
    FELDER: FELDER,
    zahl: zahl,
    feld: feld,
    eingaben: eingaben,
    einkommensteuer: einkommensteuer,
    solidaritaetszuschlag: solidaritaetszuschlag,
    gewerbesteuer: gewerbesteuer,
    hauptberuf: hauptberuf,
    gehaltRechnung: gehaltRechnung,
    nebenberuf: nebenberuf,
    arbeitswochen: arbeitswochen,
    berechnen: berechnen
  };

  if (node) module.exports = api;
  else root.Rechner = api;
})(this);
