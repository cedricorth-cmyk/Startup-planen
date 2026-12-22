/* Darstellung des Rechner-Ergebnisses. Rechnen tut rechner.js. */
(function (root) {
  'use strict';

  var W = root.Werte;
  var S = root.Stand;

  var STATUS = {
    gesetz: 'gilt',
    beschlossen: 'am Abruftag beschlossen, noch nicht verkündet',
    entwurf: 'am Abruftag NOCH NICHT BESCHLOSSEN',
    annahme: 'Annahme'
  };

  var SCHAETZUNG = 'Schätzung, keine Steuerberatung.';

  function euro(n) {
    return (Math.round(n) || 0).toLocaleString('de-DE') + ' €';
  }

  function zahl(n) {
    return Number(n).toLocaleString('de-DE', { maximumFractionDigits: 1 });
  }

  function kundenText(n) {
    return zahl(n) + (n === 1 ? ' Kunde' : ' Kunden');
  }

  /** Posten, aus denen sich der nötige Umsatz zusammensetzt. */
  function posten(r) {
    var p = r.posten;
    var liste = [['Netto für Sie', r.netto - r.vorsorge]];
    if (r.vorsorge) liste.push(['Altersvorsorge', r.vorsorge]);
    liste.push(['Einkommensteuer' + (r.neben ? ' (zusätzlich)' : ''), p.einkommensteuer]);
    if (p.soli) liste.push(['Solidaritätszuschlag', p.soli]);
    if (p.kirchensteuer) liste.push(['Kirchensteuer', p.kirchensteuer]);
    if (r.gewerbe) liste.push(['Gewerbesteuer', p.gewerbesteuer]);
    if (!r.neben) {
      liste.push(['Krankenversicherung', p.krankenversicherung]);
      liste.push(['Pflegeversicherung', p.pflegeversicherung]);
    }
    liste.push(['Betriebskosten', r.kosten]);
    return liste;
  }

  function vollSaetze(r) {
    var v = r.voll;
    var saetze = [
      'Damit Sie hauptberuflich ' + euro(v.netto) + ' netto im Monat haben, brauchen Sie bei ' + r.stundensatz +
      ' € pro Stunde etwa ' + euro(v.umsatz) + ' Umsatz im Jahr. Das sind etwa ' + kundenText(v.kunden) +
      ' im Jahr oder ' + zahl(Math.ceil(v.stundenProWoche)) + ' abrechenbare Stunden pro Woche.'
    ];
    if (v.stundenProWoche > W.annahmen.stundenVollerwerb) {
      saetze.push('Das sind mehr als ' + W.annahmen.stundenVollerwerb + ' abrechenbare Stunden pro Woche. Neben Akquise und Büro ist das schwer zu halten. Bei ' +
        W.annahmen.stundenVollerwerb + ' Stunden bräuchten Sie etwa ' + v.satzBeiVollzeit + ' € pro Stunde.');
    } else {
      saetze.push('Ab dann trägt sich der Vollerwerb rechnerisch. Prüfen Sie vorher, ob die Nachfrage über mehrere Monate stabil ist und ob Sie Rücklagen haben.');
    }
    if (v.nettoGeschaetzt) {
      saetze.push(euro(v.netto) + ' ist Ihr geschätztes Netto aus dem Hauptjob. Dort sind Beiträge zur Renten- und Arbeitslosenversicherung schon abgezogen. Selbstständig haben Sie diese Absicherung nicht automatisch.');
    }
    return saetze;
  }

  function hauptSaetze(r) {
    var saetze = ['Mit etwa ' + kundenText(r.kunden) + ' im Jahr bei ' + r.stundensatz + ' € pro Stunde trägt sich Ihr Vollerwerb rechnerisch.'];
    if (r.abrechenbar > W.annahmen.stundenVollerwerb) {
      saetze.push('Mehr als ' + W.annahmen.stundenVollerwerb + ' abrechenbare Stunden pro Woche sind neben Akquise und Büro schwer zu erreichen. Rechnen Sie zur Sicherheit auch mit weniger.');
    }
    return saetze;
  }

  function hinweise(r, a) {
    var liste = [];
    if (TARIF_OFFEN) liste.push(tarifSatz() + ' Gerechnet wird mit dem Regierungsentwurf. Nach dem damals geltenden Recht läge Ihr Stundensatz bei ' +
      r.stundensatzGeltendesRecht + ' €.');
    if (r.neben) {
      liste.push('Kranken- und Pflegeversicherung: Angenommen ist, dass Ihr Hauptjob Ihre Haupttätigkeit bleibt und deshalb keine weiteren Beiträge anfallen. Klären Sie das mit Ihrer Krankenkasse, besonders bei geringem Gehalt oder vielen Stunden.');
      if (r.abrechenbar >= W.annahmen.nebenStundenHinweis) {
        liste.push('Bei Ihren Stunden kann die Kasse Sie als hauptberuflich selbstständig einstufen (§ 5 Abs. 5 SGB V). Dann kämen Beiträge dazu und der Stundensatz wäre höher.');
      }
    } else {
      liste.push('Die Krankenkasse setzt Beiträge für Selbstständige zuerst vorläufig fest und rechnet nach dem Steuerbescheid neu ab.');
      liste.push('Rentenversicherung ist nicht eingerechnet. Manche Selbstständige sind pflichtversichert (§ 2 SGB VI), zum Beispiel Lehrende oder Personen mit nur einem Auftraggeber.');
      if (a.kinder === 'nein') liste.push('Der Zuschlag für Kinderlose zur Pflegeversicherung ist mit 0,9 % eingerechnet. Diese Erhöhung ab 2027 war am ' + W.stand + ' beschlossen, aber noch nicht verkündet; bis 2026 waren es 0,6 %. Er gilt erst nach dem 23. Geburtstag.');
    }
    if (a.taetigkeit === 'unklar') liste.push('Weil die Einordnung offen ist, ist vorsichtshalber Gewerbesteuer eingerechnet.');
    if (r.kleinunternehmerMoeglich) {
      liste.push('Ihr Umsatz liegt nicht über 25.000 €. Die Kleinunternehmerregelung (§ 19 UStG) kann in Frage kommen, dann weisen Sie keine Umsatzsteuer aus. Im Gründungsjahr gilt die Grenze von 25.000 €: Schon der Umsatz, mit dem Sie sie überschreiten, ist umsatzsteuerpflichtig. Danach gelten höchstens 25.000 € im Vorjahr und 100.000 € im laufenden Jahr.');
    } else {
      liste.push('Bei diesem Umsatz sollten Sie mit Umsatzsteuer rechnen: Sie schlagen in der Regel 19 % auf Ihren Preis auf und führen sie ab.');
    }
    liste.push('Vereinfacht: Einzelveranlagung ohne Ehegattensplitting und Kinderfreibeträge, gesetzliche Krankenversicherung. Private Krankenversicherung und Künstlersozialkasse sind nicht abgebildet.');
    liste.push('Legen Sie Geld für Steuern zurück. Am Anfang können Nachzahlung und Vorauszahlungen zusammenkommen.');
    return liste;
  }

  // Sobald in werte-2027.js der beschlossene Tarif steht, entfallen die Hinweise zum Entwurf.
  var TARIF_OFFEN = W.quellen.tarif2027.status === 'entwurf';

  function tarifSatz() {
    return 'Am ' + W.stand + ' war der Steuertarif 2027 noch nicht beschlossen.';
  }

  /** Auffälliger Hinweis, sobald die Zahlen überholt sein können. */
  function warnung(el) {
    var text = S.zahlenWarnung(null, TARIF_OFFEN);
    if (!text) return null;
    return el('p', { class: 'stand-warnung' }, [text + ' ',
      el('a', { href: S.STEUERRECHNER[1], rel: 'noopener noreferrer', target: '_blank', text: S.STEUERRECHNER[0] })]);
  }

  function quellenListe(el) {
    return el('ul', { class: 'hinweise klein' }, Object.keys(W.quellen).map(function (k) {
      var q = W.quellen[k];
      var titel = q.url
        ? el('a', { href: q.url, rel: 'noopener noreferrer', target: '_blank', text: q.titel })
        : el('span', { text: q.titel });
      return el('li', {}, [titel, ' · ' + STATUS[q.status] + (q.ersatz ? ' · nicht amtliche Fassung' : '') + ' · abgerufen ' + q.stand]);
    }));
  }

  /** Inhalt der Ergebniskarte. r ist null, wenn (noch) nicht gerechnet wurde. */
  function bauen(el, r, a) {
    if (!r) {
      return [
        el('p', { text: 'Sie haben noch keinen Stundensatz berechnet.' }),
        el('a', { class: 'knopf zweit kein-druck', href: '#schritt-5', text: 'Stundensatz berechnen' })
      ];
    }

    function kennzahl(begriff, wert, zusatz) {
      return [el('dt', { text: begriff }), el('dd', {}, [el('strong', { text: wert }), zusatz ? ' ' + zusatz : null])];
    }
    var kennzahlen = el('dl', { class: 'kennzahlen' }, [].concat(
      kennzahl('Nötiger Stundensatz', r.stundensatz + ' €', 'netto, mit 19 % Umsatzsteuer ' + r.stundensatzBrutto.toLocaleString('de-DE', { minimumFractionDigits: 2 }) + ' €'),
      kennzahl('Nötiger Umsatz', euro(r.umsatz), 'pro Jahr ohne Umsatzsteuer, etwa ' + euro(r.umsatz / 12) + ' im Monat'),
      kennzahl('Kunden dafür', zahl(r.kunden), 'pro Jahr, bei ' + zahl(r.jahresstunden) + ' abrechenbaren Stunden (' + zahl(r.abrechenbar) + ' pro Woche in ' + zahl(r.wochen) + ' Wochen)'),
      kennzahl('Geschätzte Steuern und Abgaben', euro(r.abgaben), 'pro Jahr' + (r.neben ? ', nur das, was durch den Nebenerwerb dazukommt' : ''))
    ));

    var tabelle = el('table', { class: 'posten' }, [
      el('caption', { text: 'So setzt sich der Umsatz pro Jahr zusammen' }),
      el('tbody', {}, posten(r).map(function (p) {
        return el('tr', {}, [el('th', { scope: 'row', text: p[0] }), el('td', { text: euro(p[1]) })]);
      }).concat([
        el('tr', { class: 'summe' }, [el('th', { scope: 'row', text: 'Nötiger Umsatz' }), el('td', { text: euro(r.umsatz) })])
      ]))
    ]);

    var voll = el('div', { class: 'teil' }, [el('h3', { text: 'Ab wann trägt sich der Vollerwerb?' })].concat(
      (r.neben ? vollSaetze(r) : hauptSaetze(r)).map(function (s) { return el('p', { text: s }); })
    ));

    var unsicher = el('div', { class: 'teil' }, [
      el('h3', { text: 'Das ist unsicher oder vereinfacht' }),
      el('ul', { class: 'hinweise' }, hinweise(r, a).map(function (s) { return el('li', { text: s }); }))
    ]);

    return [
      el('p', { class: 'schaetzung', text: SCHAETZUNG + ' Lassen Sie wichtige Entscheidungen von einer Steuerberatung und Ihrer Krankenkasse prüfen.' }),
      warnung(el),
      kennzahlen,
      tabelle,
      el('p', { class: 'klein', text: 'Beträge sind gerundet, deshalb kann die Summe um wenige Euro abweichen.' }),
      voll,
      unsicher,
      el('details', { class: 'kein-druck' }, [
        el('summary', { text: 'Zahlen und Quellen (Stand ' + W.stand + ')' }),
        quellenListe(el)
      ]),
      el('div', { class: 'nur-druck' }, [el('h3', { text: 'Zahlen und Quellen (Stand ' + W.stand + ')' }), quellenListe(el)]),
      el('p', { class: 'kein-druck' }, [el('a', { class: 'tippziel', href: '#schritt-5', text: 'Zahlen ändern' })])
    ];
  }

  /** Kurzfassung für „Alles kopieren“. */
  function alsText(r, a) {
    var zeilen = [
      'Meine Zahlen für 2027 (' + SCHAETZUNG + ' Stand ' + W.stand + ')',
      'Stundensatz: mindestens ' + r.stundensatz + ' € netto',
      'Umsatz pro Jahr: ' + euro(r.umsatz),
      'Steuern und Abgaben pro Jahr: ' + euro(r.abgaben),
      'Kunden pro Jahr: ' + zahl(r.kunden)
    ];
    if (r.voll) zeilen = zeilen.concat(vollSaetze(r));
    if (TARIF_OFFEN) zeilen.push(tarifSatz());
    var hinweis = S.zahlenWarnung(null, TARIF_OFFEN);
    if (hinweis) zeilen.push(hinweis);
    return zeilen.join('\n');
  }

  root.Zahlen = { bauen: bauen, alsText: alsText, euro: euro };
})(this);
