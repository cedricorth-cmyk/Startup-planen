/*
 * Vorlagen und Sprachlogik. Keine DOM-Zugriffe, damit alles testbar bleibt.
 *
 * Grundregel für grammatisch sichere Sätze: Freitext der Nutzerin oder des Nutzers
 * steht nur an Stellen, an denen er nicht gebeugt werden muss – in Anführungszeichen,
 * nach einem Doppelpunkt oder als Name nach „Branche“. Alles, was gebeugt werden
 * muss (Zielgruppe, Größe, Region), stammt aus den Listen in dieser Datei.
 */
(function (root) {
  'use strict';

  var MAX = {
    angebot: 80,
    problem: 120,
    ziel: 70,
    brancheEigen: 50,
    ort: 40,
    rolleEigen: 50,
    name: 40
  };

  // dat = Dativ Plural („Ich helfe …“), akk = Akkusativ Plural („richtet sich an …“),
  // aus = Herkunft für Solo-Selbstständige.
  var BRANCHEN = {
    handwerk: {
      label: 'Handwerk',
      dat: 'Handwerksbetrieben', akk: 'Handwerksbetriebe', aus: 'aus dem Handwerk',
      quellen: [
        ['Handwerkskammer und Innungen', 'Fragen Sie nach Infoabenden, Mitgliederverzeichnissen und Terminen, die Gästen offenstehen.'],
        ['Kreishandwerkerschaft', 'Sie bündelt die Innungen vor Ort und kennt regionale Veranstaltungen.']
      ]
    },
    gastro: {
      label: 'Gastronomie und Hotellerie', kurz: 'Gastronomie, Hotellerie',
      dat: 'Gastronomie- und Hotelbetrieben', akk: 'Gastronomie- und Hotelbetriebe', aus: 'aus Gastronomie und Hotellerie',
      quellen: [
        ['DEHOGA-Regionalverband', 'Der Branchenverband des Gastgewerbes veranstaltet Treffen und Messen.'],
        ['Karten- und Bewertungsportale', 'Suchen Sie Betriebe in Ihrem Zielgebiet und schauen Sie, wo Ihr Thema sichtbar fehlt.']
      ]
    },
    gesundheit: {
      label: 'Gesundheit und Praxen',
      dat: 'Praxen und Gesundheitsbetrieben', akk: 'Praxen und Gesundheitsbetriebe', aus: 'aus dem Gesundheitswesen',
      quellen: [
        ['Arztsuche der Kassenärztlichen Vereinigungen', 'So finden Sie Praxen nach Ort und Fachgebiet.'],
        ['Fachverbände der Heilberufe', 'Viele haben Regionalgruppen und Fachtage.']
      ]
    },
    kanzleien: {
      label: 'Steuer-, Rechts- und Wirtschaftsberatung', kurz: 'Steuer, Recht, Beratung',
      dat: 'Kanzleien', akk: 'Kanzleien', aus: 'aus Steuer-, Rechts- und Wirtschaftsberatung',
      quellen: [
        ['Verzeichnisse der Kammern', 'Steuerberater- und Rechtsanwaltskammern führen öffentliche Suchverzeichnisse.'],
        ['Berufsverbände', 'Regionale Fortbildungen und Stammtische sind gute Orte für erste Gespräche.']
      ]
    },
    industrie: {
      label: 'Industrie und Produktion',
      dat: 'Industrieunternehmen', akk: 'Industrieunternehmen', aus: 'aus der Industrie',
      quellen: [
        ['Industrie- und Handelskammer (in Österreich: Wirtschaftskammer)', 'Arbeitskreise und Veranstaltungen bringen Sie mit Betrieben ins Gespräch.'],
        ['Fachmessen', 'Die Ausstellerverzeichnisse sind eine gute Liste möglicher Zielunternehmen.']
      ]
    },
    handel: {
      label: 'Handel und E-Commerce',
      dat: 'Handelsunternehmen', akk: 'Handelsunternehmen', aus: 'aus dem Handel',
      quellen: [
        ['Handelsverband', 'Regionale Verbände bieten Arbeitskreise und Veranstaltungen.'],
        ['Werbegemeinschaften und Online-Händlergruppen', 'Dort sprechen Inhaberinnen und Inhaber offen über ihre Probleme.']
      ]
    },
    it: {
      label: 'IT und Software',
      dat: 'IT-Unternehmen', akk: 'IT-Unternehmen', aus: 'aus der IT',
      quellen: [
        ['IT-Meetups und Nutzergruppen', 'Gehen Sie hin, hören Sie zu und stellen Sie Fragen.'],
        ['Digitalverbände und IT-Netzwerke', 'Viele Regionen haben eigene IT-Initiativen mit Terminen.']
      ]
    },
    immobilien: {
      label: 'Immobilienwirtschaft',
      dat: 'Immobilienunternehmen', akk: 'Immobilienunternehmen', aus: 'aus der Immobilienwirtschaft',
      quellen: [
        ['Immobilienverbände', 'Regionaltreffen von Maklern und Verwaltungen.'],
        ['Immobilienportale', 'Dort sehen Sie, welche Anbieter in Ihrem Zielgebiet aktiv sind.']
      ]
    },
    bildung: {
      label: 'Bildung und Weiterbildung',
      dat: 'Bildungsanbietern', akk: 'Bildungsanbieter', aus: 'aus dem Bildungsbereich',
      quellen: [
        ['Kursportale und Programmhefte', 'So finden Sie Anbieter nach Thema und Ort.'],
        ['Netzwerke für Weiterbildung', 'Regionale Netzwerke laden zu Fachaustausch ein.']
      ]
    },
    agenturen: {
      label: 'Agenturen und Kreativwirtschaft', kurz: 'Agenturen, Kreative',
      dat: 'Agenturen und Kreativbetrieben', akk: 'Agenturen und Kreativbetriebe', aus: 'aus der Kreativwirtschaft',
      quellen: [
        ['Kreativwirtschafts-Netzwerke', 'Viele Städte und Länder haben eigene Anlaufstellen mit Treffen.'],
        ['Agenturen als Auftraggeber', 'Viele vergeben Teilaufträge an Selbstständige – fragen Sie danach.']
      ]
    },
    vereine: {
      label: 'Vereine und gemeinnützige Organisationen', kurz: 'Vereine, Gemeinnützige',
      dat: 'Vereinen und gemeinnützigen Organisationen', akk: 'Vereine und gemeinnützige Organisationen', aus: 'aus dem Vereinsumfeld',
      quellen: [
        ['Freiwilligenagenturen und Dachverbände', 'Sie kennen die Organisationen vor Ort und deren Termine.'],
        ['Vereinsregister und Vereinslisten der Kommunen', 'So stellen Sie eine Liste passender Organisationen zusammen.']
      ]
    },
    alle: {
      label: 'Branchenübergreifend',
      dat: 'Unternehmen', akk: 'Unternehmen', aus: 'aus verschiedenen Branchen',
      quellen: [
        ['Industrie- und Handelskammer (in Österreich: Wirtschaftskammer)', 'Gründer- und Unternehmertreffen sind branchenübergreifend.'],
        ['Unternehmernetzwerke', 'Zum Beispiel Wirtschaftsjunioren oder Mittelstandsverbände.']
      ]
    },
    andere: {
      label: 'Andere Branche (selbst eingeben)', kurz: 'Andere (selbst eingeben)',
      dat: 'Unternehmen', akk: 'Unternehmen', aus: '',
      quellen: [
        ['Branchenverband', 'Suchen Sie im Netz nach dem Branchennamen und „Verband“ – dort finden Sie Termine und oft Mitgliederlisten.'],
        ['Fachmessen und Fachportale', 'Ausstellerlisten und Anbieterverzeichnisse liefern Namen möglicher Zielunternehmen.']
      ]
    }
  };

  var GROESSEN = {
    egal: { label: 'Die Größe ist egal' },
    solo: { label: 'Solo-Selbstständige (1 Person)', kurz: '1 Person (solo)' },
    mikro: { label: 'Kleinstbetriebe (2 bis 9 Beschäftigte)', kurz: '2 bis 9 Beschäftigte' },
    klein: { label: 'Kleine Unternehmen (10 bis 49)', kurz: '10 bis 49 Beschäftigte' },
    mittel: { label: 'Mittlere Unternehmen (50 bis 249)', kurz: '50 bis 249 Beschäftigte' },
    gross: { label: 'Große Unternehmen (ab 250)', kurz: 'Ab 250 Beschäftigte' }
  };

  var REGIONEN = {
    lokal: { label: 'In meiner Region' },
    de: { label: 'Deutschlandweit' },
    dach: { label: 'Deutschland, Österreich, Schweiz', kurz: 'DACH (D, A, CH)' },
    online: { label: 'Ortsunabhängig (online)' }
  };

  var ROLLEN = {
    gf: { label: 'Geschäftsführung, Inhaber/in', kurz: 'Inhaber/in oder Chef/in', suche: 'Inhaber OR Inhaberin OR Geschäftsführer OR Geschäftsführerin' },
    marketing: { label: 'Marketingleitung', suche: '"Marketingleiter" OR "Marketingleiterin" OR "Head of Marketing"' },
    it: { label: 'IT-Leitung', suche: '"IT-Leiter" OR "IT-Leiterin" OR "Head of IT"' },
    personal: { label: 'Personalleitung', suche: '"Personalleiter" OR "Personalleiterin" OR "Head of HR"' },
    einkauf: { label: 'Einkauf', suche: '"Einkaufsleiter" OR "Einkaufsleiterin" OR Einkauf' },
    andere: { label: 'Andere Funktion (selbst eingeben)', kurz: 'Andere (selbst eingeben)', suche: '' }
  };

  var KONTAKTE = {
    kollegen: { label: 'Ehemalige Kolleginnen und Kollegen', tipp: 'Fragen Sie, wer in ihrem Umfeld Ihr Thema gerade beschäftigt.' },
    kunden: { label: 'Frühere Kunden oder Auftraggeber', tipp: 'Prüfen Sie vorher Wettbewerbs- und Abwerbeverbote aus alten Verträgen.' },
    branche: { label: 'Menschen, die in der Zielbranche arbeiten', tipp: 'Bitten Sie um 20 Minuten für Fragen aus der Praxis, nicht um einen Auftrag.' },
    selbststaendige: { label: 'Selbstständige mit denselben Kunden', tipp: 'Schlagen Sie gegenseitige Empfehlungen vor.' },
    privat: { label: 'Freunde, Familie, Nachbarschaft', tipp: 'Erklären Sie Ihr Angebot in einem Satz, damit sie es weitersagen können.' },
    vereine: { label: 'Verein, Ehrenamt, Sport, Alumni-Netzwerk', tipp: 'Erzählen Sie bei Gelegenheit, was Sie jetzt anbieten.' },
    linkedin: { label: 'Bestehende LinkedIn-Kontakte', tipp: 'Gehen Sie Ihre Liste durch und markieren Sie, wer zur Zielgruppe passt.' },
    keine: { label: 'Noch niemanden, der passt', tipp: '' }
  };

  var ANZAHLEN = {
    '0': '0 Personen',
    '5': '1 bis 5 Personen',
    '15': '6 bis 15 Personen',
    '30': '16 bis 30 Personen',
    '50': 'mehr als 30 Personen'
  };

  var QUOTES = /[„“”"«»]/g;
  var EDGE = /^[\s.,;:!?–—-]+|[\s.,;:!?–—-]+$/g;

  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function laenge(s) {
    return Array.from(s).length;
  }

  /** Bringt Freitext in eine Form, die gefahrlos in Vorlagen passt. */
  function saeubern(wert, max) {
    var s = String(wert === null || wert === undefined ? '' : wert)
      .normalize('NFC')
      .replace(/[\u0000-\u001F\u007F-\u009F\u200B\u200C\u200E\u200F\u2028\u2029\u202A-\u202E]/g, ' ')
      .replace(QUOTES, '')
      .replace(/\s+/g, ' ')
      .replace(EDGE, '');
    if (max && laenge(s) > max) {
      var kurz = Array.from(s).slice(0, max).join('');
      var leer = kurz.lastIndexOf(' ');
      if (leer > max * 0.6) kurz = kurz.slice(0, leer);
      s = kurz.replace(EDGE, '');
    }
    return /[\p{L}\p{N}]/u.test(s) ? s : '';
  }

  function ortSaeubern(wert) {
    return saeubern(wert, MAX.ort).replace(/^(im Raum|in der Region|im Großraum|Großraum|Raum|Region|in)\s+/i, '');
  }

  /** Zielgruppe in Dativ („dat“) oder Akkusativ („akk“), ohne Region. */
  function zielgruppe(a, fall) {
    var key = has(BRANCHEN, a.branche) ? a.branche : 'alle';
    var b = BRANCHEN[key];
    var nomen = b[fall];
    var zusatz = '';
    var herkunft = b.aus;
    if (key === 'andere') {
      var eigen = saeubern(a.brancheEigen, MAX.brancheEigen);
      zusatz = eigen ? ' aus der Branche „' + eigen + '“' : '';
      herkunft = zusatz.trim();
    }
    var dativ = fall === 'dat';
    switch (a.groesse) {
      case 'solo':
        return (dativ ? 'Solo-Selbstständigen' : 'Solo-Selbstständige') + (herkunft ? ' ' + herkunft : '');
      case 'mikro':
        return (dativ ? 'kleinen ' : 'kleine ') + nomen + zusatz;
      case 'klein':
        return nomen + zusatz + ' mit 10 bis 49 Beschäftigten';
      case 'mittel':
        return nomen + zusatz + ' mit 50 bis 249 Beschäftigten';
      case 'gross':
        return nomen + zusatz + ' mit mindestens 250 Beschäftigten';
      default:
        return nomen + zusatz;
    }
  }

  /** Regionsangabe mit führendem Leerzeichen, aus Ich-Perspektive. */
  function regionPhrase(a) {
    switch (a.region) {
      case 'lokal': {
        var ort = ortSaeubern(a.ort);
        return ort ? ' im Raum ' + ort : ' in meiner Region';
      }
      case 'de':
        return ' in ganz Deutschland';
      case 'dach':
        return ' in Deutschland, Österreich und der Schweiz';
      default:
        return '';
    }
  }

  function rolleName(a) {
    if (a.rolle === 'andere') return saeubern(a.rolleEigen, MAX.rolleEigen) || 'zuständige Person';
    return has(ROLLEN, a.rolle) ? ROLLEN[a.rolle].label : 'zuständige Person';
  }

  function werte(a) {
    return {
      angebot: saeubern(a.angebot, MAX.angebot) || '[Ihr Angebot]',
      problem: saeubern(a.problem, MAX.problem) || '[Problem Ihrer Kunden]',
      ziel: saeubern(a.ziel, MAX.ziel) || '[Ziel Ihrer Kunden]',
      name: saeubern(a.name, MAX.name) || '[Ihr Name]'
    };
  }

  function positionierung(a) {
    var w = werte(a);
    return 'Ich helfe ' + zielgruppe(a, 'dat') + regionPhrase(a) +
      ', das Ziel „' + w.ziel + '“ zu erreichen, indem ich Folgendes anbiete: ' + w.angebot + '.';
  }

  function nachrichtBekannte(a, anrede) {
    var w = werte(a);
    var du = anrede !== 'sie';
    var start = a.modus === 'neben' ? 'ich mache mich nebenberuflich selbstständig' : 'ich mache mich selbstständig';
    return [
      du ? 'Hallo [Vorname],' : 'Guten Tag [Anrede und Name],',
      '',
      start + (du ? ' und möchte, dass du es von mir selbst hörst.' : ' und möchte, dass Sie es von mir selbst hören.'),
      '',
      'Mein Angebot: ' + w.angebot + '. Es richtet sich an ' + zielgruppe(a, 'akk') + regionPhrase(a) +
        '. Dieses Problem möchte ich lösen: „' + w.problem + '“.',
      '',
      du
        ? 'Kennst du jemanden, für den das ein Thema ist? Oder hast du 20 Minuten, um mir ehrlich zu sagen, was du davon hältst? Beides würde mir sehr helfen.'
        : 'Kennen Sie jemanden, für den das ein Thema ist? Oder haben Sie 20 Minuten, um mir ehrlich zu sagen, was Sie davon halten? Beides würde mir sehr helfen.',
      '',
      'Viele Grüße',
      w.name
    ].join('\n');
  }

  // Platz, den ein Name anstelle von „[Name]“ einnehmen darf.
  var NAME_PLATZ = 20;

  function anfrageLaenge(text) {
    return laenge(text) + (text.indexOf('[Name]') >= 0 ? NAME_PLATZ - 6 : 0);
  }

  /**
   * LinkedIn-Kontaktanfrage, bewusst ohne Verkaufsangebot. Wählt die ausführlichste
   * Fassung, die mit eingesetztem Namen ins Zeichenlimit passt.
   */
  function nachrichtAnfrage(a, limit) {
    var w = werte(a);
    var max = limit === 300 ? 300 : 200;
    var dat = zielgruppe(a, 'dat');
    var gruss = ' Viele Grüße, ' + w.name;
    var anfang = 'Guten Tag [Name], ';
    var thema = 'mein Thema ist „' + w.ziel + '“';
    var fassungen = [
      anfang + thema + ' bei ' + dat + regionPhrase(a) + '. Mich interessiert, wie Sie heute damit umgehen und was Sie dabei bremst. Ich würde mich freuen, mich mit Ihnen zu vernetzen.' + gruss,
      anfang + thema + ' bei ' + dat + '. Mich interessiert, wie Sie damit umgehen. Ich würde mich gern mit Ihnen vernetzen.' + gruss,
      anfang + thema + ' bei ' + dat + '. Ich würde mich gern mit Ihnen vernetzen.' + gruss,
      anfang + thema + '. Ich würde mich gern mit Ihnen vernetzen.' + gruss,
      anfang + 'ich würde mich gern mit Ihnen vernetzen.' + gruss
    ];
    for (var i = 0; i < fassungen.length; i++) {
      if (anfrageLaenge(fassungen[i]) <= max) return fassungen[i];
    }
    return fassungen[fassungen.length - 1];
  }

  function nachrichtNachfassen(a, anrede) {
    var w = werte(a);
    var du = anrede === 'du';
    return [
      du ? 'Hallo [Vorname],' : 'Guten Tag [Anrede und Name],',
      '',
      du
        ? 'vor ein paar Tagen habe ich dir zum Thema „' + w.ziel + '“ geschrieben. Falls es gerade nicht passt: kein Problem. Gib mir kurz Bescheid, dann frage ich nicht weiter nach.'
        : 'vor ein paar Tagen habe ich Ihnen zum Thema „' + w.ziel + '“ geschrieben. Falls es gerade nicht passt: kein Problem. Geben Sie mir kurz Bescheid, dann frage ich nicht weiter nach.',
      '',
      du
        ? 'Falls es doch interessant ist: Hast du in den nächsten zwei Wochen 20 Minuten für ein kurzes Gespräch?'
        : 'Falls es doch interessant ist: Haben Sie in den nächsten zwei Wochen 20 Minuten für ein kurzes Gespräch?',
      '',
      'Viele Grüße',
      w.name
    ].join('\n');
  }

  /** Liste der Fundorte: [{titel, text}] */
  function fundorte(a) {
    var liste = [];
    function neu(titel, text) {
      liste.push({ titel: titel, text: text });
    }

    var rolle = ROLLEN[a.rolle];
    var suche = rolle && rolle.suche ? rolle.suche : '"' + rolleName(a) + '"';
    var filter = [];
    if (a.region === 'lokal') filter.push(ortSaeubern(a.ort) ? 'Standort „' + ortSaeubern(a.ort) + '“' : 'Standort: Ihre Region');
    else if (a.region === 'de') filter.push('Standort „Deutschland“');
    else if (a.region === 'dach') filter.push('Standorte „Deutschland“, „Österreich“, „Schweiz“');
    if (a.branche === 'andere' && saeubern(a.brancheEigen, MAX.brancheEigen)) {
      filter.push('Branche „' + saeubern(a.brancheEigen, MAX.brancheEigen) + '“');
    } else if (a.branche !== 'alle' && has(BRANCHEN, a.branche) && a.branche !== 'andere') {
      filter.push('Branche „' + BRANCHEN[a.branche].label + '“');
    }
    neu('LinkedIn-Personensuche', 'Suchbegriffe: ' + suche + (filter.length ? '. Filter: ' + filter.join(', ') : '') + '.');

    var branche = BRANCHEN[has(BRANCHEN, a.branche) ? a.branche : 'alle'];
    branche.quellen.forEach(function (q) { neu(q[0], q[1]); });

    if (a.region === 'lokal') {
      neu('Wirtschaftsförderung und Gewerbeverein', 'Stadt oder Landkreis kennen lokale Unternehmertreffen.');
    } else if (a.region === 'online') {
      neu('Fachforen und Online-Gruppen', 'Beantworten Sie Fragen Ihrer Zielgruppe, ohne gleich zu werben.');
    } else {
      neu('Branchenkonferenzen und Online-Veranstaltungen', 'Teilnehmer- und Referentenlisten zeigen, wer sich für Ihr Thema interessiert.');
    }

    if (a.groesse === 'solo' || a.groesse === 'mikro') {
      neu('Gründer- und Unternehmerstammtische', 'Hier sitzen die Entscheidungsperson und Sie am selben Tisch.');
    } else if (a.groesse === 'mittel' || a.groesse === 'gross') {
      neu('Unternehmenswebseiten und Pressemitteilungen', 'Neue Standorte, Projekte oder Führungswechsel sind gute Gesprächsanlässe.');
    }

    neu('Stellenanzeigen', 'Wer Personal zu Ihrem Thema sucht, hat dort wahrscheinlich gerade Bedarf.');

    (a.kontakte || []).forEach(function (k) {
      if (has(KONTAKTE, k) && k !== 'keine') neu('Ihr Netzwerk: ' + KONTAKTE[k].label, KONTAKTE[k].tipp);
    });

    return liste;
  }

  var api = {
    MAX: MAX,
    BRANCHEN: BRANCHEN,
    GROESSEN: GROESSEN,
    REGIONEN: REGIONEN,
    ROLLEN: ROLLEN,
    KONTAKTE: KONTAKTE,
    ANZAHLEN: ANZAHLEN,
    NAME_PLATZ: NAME_PLATZ,
    laenge: laenge,
    saeubern: saeubern,
    zielgruppe: zielgruppe,
    regionPhrase: regionPhrase,
    rolleName: rolleName,
    positionierung: positionierung,
    nachrichtBekannte: nachrichtBekannte,
    nachrichtAnfrage: nachrichtAnfrage,
    anfrageLaenge: anfrageLaenge,
    nachrichtNachfassen: nachrichtNachfassen,
    fundorte: fundorte
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Texte = api;
})(this);
