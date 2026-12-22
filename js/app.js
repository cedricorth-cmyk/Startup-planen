/* Oberfläche. Nutzereingaben werden ausschließlich als Text gesetzt, nie als HTML. */
(function () {
  'use strict';

  var Texte = window.Texte;
  var Plan = window.Plan;
  var Rechner = window.Rechner;
  var Zahlen = window.Zahlen;
  var Kompass = window.Kompass;
  var PLZ = window.PLZ;
  var Foerderung = window.Foerderung;
  var Kalender = window.Kalender;

  var SPEICHER = 'erste10kunden.v1';
  var OUTREACH = 'https://outreach.orthxbizai.com';
  var SCHRITTE = ['Ihr Angebot', 'Ihre Zielkunden', 'Ihre Zeit', 'Ihre Kontakte', 'Ihre Zahlen'];
  // Schritt 5 (Rechner) ist freiwillig; für den Plan reichen die Schritte 1 bis 4.
  var PFLICHT = 4;
  var ZAHLENFELDER = ['netto', 'gehalt', 'nettoVoll', 'kosten', 'abrechenbar', 'kundenstunden', 'urlaub', 'krank', 'hebesatz', 'zusatz', 'vorsorge'];
  var RECHNER_AUSWAHL = ['taetigkeit', 'kirche', 'kinder'];
  var FEHLERTEXTE = {
    netto: 'Bitte geben Sie einen Monatsbetrag zwischen 1 und 50.000 Euro ein.',
    gehalt: 'Bitte geben Sie Ihr Bruttojahresgehalt ein, zum Beispiel 45.000.',
    nettoVoll: 'Bitte geben Sie einen Monatsbetrag zwischen 1 und 50.000 Euro ein oder lassen Sie das Feld leer.',
    kosten: 'Bitte geben Sie einen Monatsbetrag ein, auch 0 ist möglich.',
    abrechenbar: 'Bitte geben Sie eine Zahl zwischen 1 und 60 ein.',
    kundenstunden: 'Bitte geben Sie eine Zahl zwischen 1 und 2.000 ein.',
    urlaub: 'Bitte geben Sie eine Zahl zwischen 0 und 100 ein.',
    krank: 'Bitte geben Sie eine Zahl zwischen 0 und 100 ein.',
    hebesatz: 'Bitte geben Sie eine Zahl zwischen 280 und 900 ein.',
    zusatz: 'Bitte geben Sie eine Zahl zwischen 0 und 8 ein.',
    vorsorge: 'Bitte geben Sie einen Monatsbetrag ein oder lassen Sie das Feld leer.',
    taetigkeit: 'Bitte wählen Sie die Art der Tätigkeit.',
    kirche: 'Bitte wählen Sie eine Angabe zur Kirchensteuer.',
    kinder: 'Bitte wählen Sie Ja oder Nein.'
  };
  var TEXTFELDER = ['angebot', 'problem', 'ziel', 'brancheEigen', 'ort', 'rolleEigen', 'name', 'stunden'].concat(ZAHLENFELDER, RECHNER_AUSWAHL);
  var AUSWAHL = {
    branche: Texte.BRANCHEN,
    groesse: Texte.GROESSEN,
    region: Texte.REGIONEN,
    rolle: Texte.ROLLEN,
    anzahl: Texte.ANZAHLEN
  };
  var REIHENFOLGE_ANZAHL = ['0', '5', '15', '30', '50'];
  var TITEL = 'Erste-10-Kunden-Planer – kostenlos für Selbstständige';

  var $ = function (id) { return document.getElementById(id); };
  var form = $('form');

  var zustand = leererZustand();

  // ---------- Zustand und Speicher ----------

  function leererZustand() {
    return {
      angaben: {
        angebot: '', problem: '', ziel: '', branche: '', brancheEigen: '', groesse: '', region: '', ort: '',
        rolle: '', rolleEigen: '', stunden: '', modus: '', kontakte: [], anzahl: '', name: '',
        netto: '', gehalt: '', nettoVoll: '', kosten: '', abrechenbar: '', kundenstunden: '', urlaub: '', krank: '',
        hebesatz: '', zusatz: '', vorsorge: '', taetigkeit: '', kirche: 'keine', kinder: '', rechnung: '', bundesland: '', plz: '', start: ''
      },
      optionen: { anredeBekannte: 'du', anredeNachfassen: 'sie', limit: 200 },
      bearbeitet: {},
      erledigt: {}
    };
  }

  function istObjekt(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x);
  }

  function laden() {
    var z = leererZustand();
    var roh;
    try {
      roh = JSON.parse(window.localStorage.getItem(SPEICHER));
    } catch (e) {
      return z;
    }
    if (!istObjekt(roh)) return z;
    var a = istObjekt(roh.angaben) ? roh.angaben : {};
    Object.keys(z.angaben).forEach(function (k) {
      if (k === 'kontakte') {
        if (Array.isArray(a.kontakte)) {
          z.angaben.kontakte = a.kontakte.filter(function (x) { return Object.prototype.hasOwnProperty.call(Texte.KONTAKTE, x); });
        }
      } else if (typeof a[k] === 'string') {
        z.angaben[k] = a[k].slice(0, 200);
      }
    });
    var o = istObjekt(roh.optionen) ? roh.optionen : {};
    if (o.anredeBekannte === 'sie') z.optionen.anredeBekannte = 'sie';
    if (o.anredeNachfassen === 'du') z.optionen.anredeNachfassen = 'du';
    if (o.limit === 300) z.optionen.limit = 300;
    if (istObjekt(roh.bearbeitet)) {
      Object.keys(roh.bearbeitet).forEach(function (k) {
        var e = roh.bearbeitet[k];
        if (istObjekt(e) && typeof e.text === 'string' && typeof e.basis === 'string') {
          z.bearbeitet[k] = { text: e.text.slice(0, 3000), basis: e.basis.slice(0, 3000) };
        }
      });
    }
    if (istObjekt(roh.erledigt)) {
      Object.keys(roh.erledigt).forEach(function (k) {
        if (roh.erledigt[k] === true) z.erledigt[k] = true;
      });
    }
    return z;
  }

  function speichern() {
    try {
      window.localStorage.setItem(SPEICHER, JSON.stringify(zustand));
    } catch (e) {
      melden('Ihr Browser erlaubt das Speichern nicht. Die Eingaben gehen beim Schließen verloren.');
    }
  }

  // ---------- Hilfen ----------

  var meldungTimer;
  function melden(text) {
    var m = $('meldung');
    m.textContent = text;
    m.classList.add('sichtbar');
    window.clearTimeout(meldungTimer);
    meldungTimer = window.setTimeout(function () {
      m.classList.remove('sichtbar');
      m.textContent = '';
    }, 4000);
  }

  function el(tag, attrs, kinder) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kinder || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }

  function kopieren(text) {
    function ersatz() {
      var t = el('textarea', { class: 'unsichtbar', readonly: '', 'aria-hidden': 'true' });
      var vorher = document.activeElement;
      t.value = text;
      document.body.appendChild(t);
      t.select();
      t.setSelectionRange(0, t.value.length); // iOS
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.remove();
      if (vorher && vorher.focus) vorher.focus({ preventScroll: true });
      melden(ok ? 'Kopiert.' : 'Kopieren nicht möglich. Bitte markieren Sie den Text selbst.');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { melden('Kopiert.'); }, ersatz);
    } else {
      ersatz();
    }
  }

  function kopierKnopf(beschriftung, hole, was) {
    var b = el('button', { type: 'button', class: 'knopf zweit kein-druck', text: beschriftung });
    if (was) b.setAttribute('aria-label', beschriftung + ': ' + was);
    b.addEventListener('click', function () { kopieren(hole()); });
    return b;
  }

  // ---------- Formular ----------

  function auswahlFuellen() {
    Object.keys(AUSWAHL).forEach(function (id) {
      var s = $(id);
      s.appendChild(el('option', { value: '', text: 'Bitte wählen' }));
      var schluessel = id === 'anzahl' ? REIHENFOLGE_ANZAHL : Object.keys(AUSWAHL[id]);
      schluessel.forEach(function (k) {
        var v = AUSWAHL[id][k];
        s.appendChild(el('option', { value: k, text: typeof v === 'string' ? v : v.kurz || v.label }));
      });
    });
    Object.keys(Texte.KONTAKTE).forEach(function (k) {
      var box = el('input', { type: 'checkbox', name: 'kontakte', value: k });
      if ($('kontakte-liste').children.length === 0) box.id = 'kontakte';
      $('kontakte-liste').appendChild(el('label', { class: 'wahl' }, [box, ' ', el('span', { text: Texte.KONTAKTE[k].label })]));
    });
  }

  function formularAusZustand() {
    var a = zustand.angaben;
    TEXTFELDER.forEach(function (id) { $(id).value = a[id]; });
    Object.keys(AUSWAHL).forEach(function (id) {
      $(id).value = Object.prototype.hasOwnProperty.call(AUSWAHL[id], a[id]) ? a[id] : '';
    });
    form.querySelectorAll('input[name="modus"]').forEach(function (r) { r.checked = r.value === a.modus; });
    form.querySelectorAll('input[name="kontakte"]').forEach(function (c) { c.checked = a.kontakte.indexOf(c.value) >= 0; });
    abhaengigeFelder();
  }

  function zustandAusFormular() {
    var a = zustand.angaben;
    TEXTFELDER.concat(Object.keys(AUSWAHL)).forEach(function (id) { a[id] = $(id).value; });
    var modus = form.querySelector('input[name="modus"]:checked');
    a.modus = modus ? modus.value : '';
    a.kontakte = Array.prototype.map.call(form.querySelectorAll('input[name="kontakte"]:checked'), function (c) { return c.value; });
  }

  function abhaengigeFelder() {
    $('feld-brancheEigen').hidden = $('branche').value !== 'andere';
    $('feld-rolleEigen').hidden = $('rolle').value !== 'andere';
    $('feld-ort').hidden = $('region').value !== 'lokal';
    var neben = zustand.angaben.modus === 'neben';
    $('feld-gehalt').hidden = !neben;
    $('feld-nettoVoll').hidden = !neben;
    $('netto-label').textContent = neben ? 'Gewünschtes Netto aus der Selbstständigkeit pro Monat in Euro' : 'Gewünschtes Netto pro Monat in Euro';
    $('feld-hebesatz').hidden = $('taetigkeit').value === 'frei';
    document.querySelectorAll('.chip[data-stunden]').forEach(function (c) {
      c.setAttribute('aria-pressed', String($('stunden').value === c.dataset.stunden));
    });
    vorschau();
  }

  function vorschau() {
    var a = zustand.angaben;
    var bereit = a.branche && a.groesse && a.region && Texte.saeubern(a.ziel) && Texte.saeubern(a.angebot);
    $('vorschau').hidden = !bereit;
    if (bereit) $('vorschau-text').textContent = Texte.positionierung(a);
  }

  /** Prüft einen Schritt und liefert {feld: Meldung}. */
  function pruefen(schritt) {
    var a = zustand.angaben;
    var f = {};
    function text(id, meldung) {
      if (!Texte.saeubern(a[id], Texte.MAX[id])) f[id] = meldung;
    }
    function wahl(id, meldung) {
      if (!Object.prototype.hasOwnProperty.call(AUSWAHL[id], a[id])) f[id] = meldung;
    }
    if (schritt === 1) {
      text('angebot', 'Bitte nennen Sie Ihr Angebot in ein paar Worten.');
      text('problem', 'Bitte beschreiben Sie das Problem in ein paar Worten.');
      text('ziel', 'Bitte nennen Sie das Ziel in ein paar Worten.');
    } else if (schritt === 2) {
      wahl('branche', 'Bitte wählen Sie eine Branche.');
      if (a.branche === 'andere') text('brancheEigen', 'Bitte nennen Sie die Branche.');
      wahl('groesse', 'Bitte wählen Sie eine Unternehmensgröße.');
      wahl('region', 'Bitte wählen Sie eine Region.');
      wahl('rolle', 'Bitte wählen Sie eine Ansprechperson.');
      if (a.rolle === 'andere') text('rolleEigen', 'Bitte nennen Sie die Funktion.');
    } else if (schritt === 3) {
      if (Plan.stundenZahl(a.stunden) === null) f.stunden = 'Bitte geben Sie eine Zahl zwischen 1 und 60 ein.';
      if (a.modus !== 'haupt' && a.modus !== 'neben') f.modus = 'Bitte wählen Sie haupt- oder nebenberuflich.';
    } else if (schritt === 4) {
      if (!a.kontakte.length) f.kontakte = 'Bitte wählen Sie mindestens einen Punkt, gern auch „Noch niemanden“.';
      wahl('anzahl', 'Bitte wählen Sie eine ungefähre Anzahl.');
    } else if (schritt === 5) {
      Rechner.eingaben(a).fehler.forEach(function (id) { f[id] = FEHLERTEXTE[id]; });
    }
    return f;
  }

  function fehlerZeigen(fehler) {
    form.querySelectorAll('.fehler').forEach(function (p) { p.hidden = true; p.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach(function (n) { n.removeAttribute('aria-invalid'); });
    var ids = Object.keys(fehler);
    ids.forEach(function (id) {
      var p = $(id + '-fehler');
      p.textContent = fehler[id];
      p.hidden = false;
      var feld = $(id);
      if (feld) feld.setAttribute('aria-invalid', 'true');
    });
    if (ids.length) {
      var erstes = $(ids[0]);
      if (erstes) erstes.focus();
    }
  }

  /** Eine Meldung verschwindet, sobald das Feld bearbeitet wird. */
  function fehlerEntfernen(id) {
    var p = $(id + '-fehler');
    if (!p || p.hidden) return;
    p.hidden = true;
    p.textContent = '';
    if ($(id)) $(id).removeAttribute('aria-invalid');
  }

  function ersterFehlerSchritt(bis) {
    for (var s = 1; s <= bis; s++) {
      if (Object.keys(pruefen(s)).length) return s;
    }
    return 0;
  }

  // ---------- Navigation ----------

  function ziel() {
    var h = window.location.hash;
    if (h === '#ergebnis') return 'ergebnis';
    var m = /^#schritt-([1-5])$/.exec(h);
    return m ? Number(m[1]) : 'start';
  }

  function gehen(wohin) {
    var hash = typeof wohin === 'string' ? '#' + wohin : '#schritt-' + wohin;
    if (window.location.hash === hash) anzeigen(true);
    else window.location.hash = hash;
  }

  function anzeigen(fokus) {
    var wohin = ziel();
    var istStart = wohin === 'start';
    $('start').hidden = !istStart;
    document.querySelectorAll('.breite').forEach(function (n) { n.classList.toggle('weit', istStart); });
    if (istStart) {
      $('fragebogen').hidden = true;
      $('ergebnis').hidden = true;
      document.title = TITEL;
      startKnoepfe();
      regionZeigen();
      if (!window.PLZDATEN) plzNachschlagen();
      if (fokus) {
        window.scrollTo(0, 0);
        $('start-titel').focus({ preventScroll: true });
      }
      return;
    }
    // Nicht über unvollständige Schritte hinausspringen.
    var offen = ersterFehlerSchritt(wohin === 'ergebnis' ? PFLICHT : Math.min(wohin - 1, PFLICHT));
    if (offen) {
      wohin = offen;
      window.history.replaceState(null, '', '#schritt-' + offen);
    }
    var istErgebnis = wohin === 'ergebnis';
    $('fragebogen').hidden = istErgebnis;
    $('ergebnis').hidden = !istErgebnis;
    document.title = istErgebnis ? 'Mein Plan für die ersten 10 Kunden' : TITEL;

    if (istErgebnis) {
      ergebnisBauen();
      if (fokus) {
        window.scrollTo(0, 0);
        $('ergebnis-titel').focus({ preventScroll: true });
      }
      return;
    }

    document.querySelectorAll('.punkte li').forEach(function (li, i) {
      li.className = i + 1 < wohin ? 'fertig' : i + 1 === wohin ? 'aktiv' : '';
    });
    $('fortschritt').value = wohin;
    $('fortschritt-text').textContent = 'Schritt ' + wohin + ' von ' + SCHRITTE.length + ': ' + SCHRITTE[wohin - 1] + (wohin > PFLICHT ? ' (freiwillig)' : '');
    form.querySelectorAll('.schritt').forEach(function (s) { s.hidden = Number(s.dataset.schritt) !== wohin; });
    $('zurueck').hidden = wohin === 1;
    $('weiter').textContent = wohin === SCHRITTE.length ? 'Plan anzeigen' : 'Weiter';
    $('nav-ohne').hidden = wohin !== SCHRITTE.length;
    fehlerZeigen({});
    vorschau();
    if (fokus) {
      window.scrollTo(0, 0);
      form.querySelector('.schritt[data-schritt="' + wohin + '"] h2').focus({ preventScroll: true });
    }
  }

  /** Beschriftet die Startknöpfe passend zum Stand: neu, angefangen oder fertig. */
  function startKnoepfe() {
    var a = zustand.angaben;
    var offen = ersterFehlerSchritt(PFLICHT);
    var text = !offen ? 'Meinen Plan öffnen' : a.angebot ? 'Weiter ausfüllen' : 'Plan starten';
    var ziel = !offen ? '#ergebnis' : '#schritt-' + offen;
    document.querySelectorAll('.start-knopf').forEach(function (k) {
      k.textContent = text;
      k.setAttribute('href', ziel);
    });
  }

  // Treffer der zuletzt nachgeschlagenen Postleitzahl; leer, solange keine vollständige bekannt ist.
  var plzTreffer = [];

  function regionZeigen() {
    var a = zustand.angaben;
    var plz = /^\d{5}$/.test(a.plz) ? a.plz : '';
    plzTreffer = plz && window.PLZDATEN ? PLZ.suchen(window.PLZDATEN, plz) : [];
    document.querySelectorAll('select.bundesland').forEach(function (s) {
      var karteNode = s.closest('.karte');
      var feld = karteNode.querySelector('input.plz');
      if (feld !== document.activeElement) feld.value = a.plz;
      s.value = Kompass.finden(a.bundesland) ? a.bundesland : '';
      var halter = karteNode.querySelector('.anlaufstellen');
      halter.replaceChildren.apply(halter, plzTreffer.length
        ? Kompass.zurPlz(el, plz, plzTreffer, window.PLZDATEN)
        : Kompass.bauen(el, s.value));
    });
    plzStand(plz);
    foerderungZeigen();
  }

  function plzStand(plz) {
    var text = '';
    if (plzTreffer.length) {
      text = plz + ': ' + plzTreffer.map(function (t) { return t.kreis; }).join(', ');
    } else if (plz && window.PLZDATEN) {
      text = 'Diese Postleitzahl kennen wir nicht, etwa weil sie nur für Postfächer gilt. Bitte wählen Sie Ihr Bundesland.';
    }
    document.querySelectorAll('.plz-stand').forEach(function (p) { p.textContent = text; });
  }

  /** Lädt die Postleitzahldaten, sobald sie gebraucht werden, und zeigt danach die Treffer. */
  function plzNachschlagen() {
    var plz = zustand.angaben.plz;
    if (!/^\d{5}$/.test(plz)) return;
    PLZ.laden(function (daten) {
      if (zustand.angaben.plz !== plz) return;
      if (!daten) {
        document.querySelectorAll('.plz-stand').forEach(function (p) {
          p.textContent = 'Die Postleitzahlen ließen sich nicht laden. Bitte wählen Sie Ihr Bundesland.';
        });
        return;
      }
      var treffer = PLZ.suchen(daten, plz);
      if (treffer.length) zustand.angaben.bundesland = treffer[0].land;
      speichern();
      regionZeigen();
    });
  }

  function plzEingabe(e) {
    var feld = e.target;
    var ziffern = feld.value.replace(/\D/g, '').slice(0, 5);
    if (ziffern !== feld.value) feld.value = ziffern;
    var vorher = zustand.angaben.plz;
    zustand.angaben.plz = ziffern.length === 5 ? ziffern : '';
    if (zustand.angaben.plz === vorher) return;
    speichern();
    // Beim Ändern verschwindet das alte Ergebnis sofort, die Eingabe bleibt stehen.
    if (zustand.angaben.plz) plzNachschlagen();
    else regionZeigen();
  }

  function regionWaehlen(e) {
    zustand.angaben.bundesland = e.target.value;
    zustand.angaben.plz = '';
    document.querySelectorAll('input.plz').forEach(function (f) { f.value = ''; });
    speichern();
    regionZeigen();
  }

  // ---------- Förderung ----------

  function quelleLink(q) {
    return el('a', { class: 'tippziel', href: q[1], target: '_blank', rel: 'noopener noreferrer', text: q[0] });
  }

  function euro(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
  }

  function foerderKarten() {
    var a = zustand.angaben;
    var land = Kompass.finden(a.bundesland);
    if (land && land.stellen) {
      return [el('p', { text: 'Die Angaben hier gelten für Deutschland. Stellen in ' + land.name + ' finden Sie unter „Anlaufstellen in Ihrer Region“.' })];
    }
    var Q = Foerderung.QUELLEN;
    var saetze = Foerderung.saetze(plzTreffer.map(function (t) { return t.code; }), a.bundesland);
    var hoehe = saetze.map(function (s) { return s.satz + ' % der Kosten, höchstens ' + euro(s.hoechstens); }).join(' oder ');
    var ort = plzTreffer.length ? 'bei Ihrer Postleitzahl' : saetze.length === 1 ? 'in Ihrem Bundesland' : 'je nach Standort';

    var richtlinie = Stand.bafa();
    var alt = Stand.alterHinweis();
    var zuschuss = el('div', { class: 'foerder' }, [
      el('h3', { text: 'Gründungszuschuss der Agentur für Arbeit' }),
      el('p', { class: 'foerder-bedingung', text: 'Nur, wenn Sie Arbeitslosengeld beziehen.' }),
      a.modus === 'neben' ? el('p', { text: 'Sie haben „nebenberuflich“ gewählt: Gefördert wird nur, wer die Selbstständigkeit hauptberuflich ausübt, also mindestens 15 Stunden pro Woche.' }) : null,
      el('p', { text: 'Zu Beginn brauchen Sie noch mindestens 150 Tage Anspruch (Ausnahmen für Menschen mit Behinderungen), und eine fachkundige Stelle muss Ihr Vorhaben prüfen. Vereinbaren Sie vor dem Start einen Termin bei Ihrer Vermittlungsfachkraft und stellen Sie den Antrag, bevor Sie beginnen. Phase 1: sechs Monate lang Ihr Arbeitslosengeld plus 300 € im Monat. Phase 2 auf Antrag: neun Monate lang 300 € im Monat. Kein Rechtsanspruch.' }),
      el('p', { class: 'klein' }, ['Quelle: ', quelleLink(Q.gruendungszuschuss)])
    ]);

    var bafa = el('div', { class: 'foerder' }, [
      el('h3', { text: 'Zuschuss zu einer Unternehmensberatung (BAFA)' }),
      el('p', { class: 'foerder-bedingung', text: 'Nicht für Sie, wenn Sie selbst beratend oder schulend arbeiten oder arbeiten wollen, etwa in der Unternehmens-, Steuer- oder Rechtsberatung.' }),
      richtlinie.vorbei ? null : el('p', { class: 'foerder-betrag', text: 'Zuschuss ' + ort + ': ' + hoehe + ' (förderfähig sind bis zu ' + euro(Foerderung.KOSTEN_HOECHSTENS) + ' Beratungskosten).' }),
      richtlinie.vorbei ? null : el('p', { text: 'Für bereits gegründete Unternehmen und Freie Berufe. Erst online beantragen und das Informationsschreiben der Leitstelle abwarten. Wer vorher beginnt, wird nicht gefördert; schon der Abschluss des Beratungsvertrags zählt als Beginn.' }),
      el('p', { text: richtlinie.text }),
      el('p', { class: 'klein' }, ['Quellen: ', quelleLink(Q.richtlinie), ' · ', quelleLink(Q.merkblatt)])
    ]);

    var laender = plzTreffer.length ? plzTreffer.map(function (t) { return Kompass.finden(t.land); }) : land ? [land] : [];
    laender = laender.filter(function (l, i) { return laender.indexOf(l) === i; });
    var bank = el('div', { class: 'foerder' }, [
      el('h3', { text: 'Förderbank Ihres Bundeslands' }),
      el('p', { text: laender.length
        ? 'Sie informiert über Kredite und Zuschüsse für Gründungen.'
        : 'Geben Sie unten Ihre Postleitzahl ein oder wählen Sie Ihr Bundesland.' })
    ].concat(laender.map(function (l) {
      return el('p', {}, [el('a', { class: 'tippziel', href: l.foerderbank[1], target: '_blank', rel: 'noopener noreferrer', text: l.foerderbank[0] })]);
    })));

    return [
      el('p', { text: 'Prüfen Sie diese Möglichkeiten, bevor Sie Verträge unterschreiben. Ob Sie Geld bekommen, entscheidet immer die jeweilige Stelle.' }),
      alt ? el('p', { class: 'stand-warnung', text: alt }) : null,
      zuschuss, bafa, bank,
      // Im PDF fehlt die Region-Karte mit den Auswahlfeldern, deshalb stehen die Kammern hier.
      plzTreffer.length ? el('div', { class: 'foerder nur-druck' }, [el('h3', { text: 'Zuständige Kammern für ' + a.plz })].concat(plzTreffer.map(function (t) {
        return el('p', { text: t.kreis + ': ' + t.ihk.concat(Stand.hwkNamen(t.hwk)).join(', ') });
      }))) : null,
      el('p', { class: 'klein', text: 'Stand ' + Foerderung.STAND + '. Keine Rechts- oder Steuerberatung.' })
    ];
  }

  function foerderungZeigen() {
    var halter = $('foerderung-inhalt');
    if (halter) halter.replaceChildren.apply(halter, foerderKarten().filter(Boolean));
  }

  function hinscrollen(id) {
    var titel = $(id).querySelector('h2');
    $(id).scrollIntoView();
    titel.focus({ preventScroll: true });
  }

  function aktuellerSchritt() {
    var sichtbar = form.querySelector('.schritt:not([hidden])');
    return sichtbar ? Number(sichtbar.dataset.schritt) : 1;
  }

  // ---------- Ergebnis ----------

  function svg(tag, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  /** Kopfzeile des Ergebnisses: Fortschrittsring und die wichtigsten Zahlen. */
  function uebersicht(a, r, wochen) {
    var alle = [];
    wochen.forEach(function (w) { alle = alle.concat(w.aufgaben); });
    var U = 2 * Math.PI * 26;
    var bogen = svg('circle', { cx: 32, cy: 32, r: 26, class: 'ring-wert', 'stroke-dasharray': U, transform: 'rotate(-90 32 32)' });
    var ring = svg('svg', { viewBox: '0 0 64 64', class: 'ring', 'aria-hidden': 'true' });
    ring.appendChild(svg('circle', { cx: 32, cy: 32, r: 26, class: 'ring-grund' }));
    ring.appendChild(bogen);
    var zahl = el('strong');
    function setzen() {
      var fertig = alle.filter(function (t) { return zustand.erledigt[t.id]; }).length;
      bogen.setAttribute('stroke-dashoffset', U * (1 - fertig / alle.length));
      zahl.textContent = fertig + ' von ' + alle.length;
    }
    setzen();
    function kachel(titel, wert) {
      return el('div', {}, [el('dt', { text: titel }), el('dd', { text: wert })]);
    }
    var box = el('div', { class: 'uebersicht kein-druck' }, [
      el('div', { class: 'ring-zeile' }, [ring, el('p', {}, [zahl, ' Aufgaben erledigt'])]),
      el('dl', {}, [
        kachel('Stundensatz', r ? r.stundensatz + ' €' : 'offen'),
        kachel('Kunden pro Jahr', r ? String(r.kunden) : 'offen'),
        kachel('Zeit pro Woche', String(Plan.stundenZahl(a.stunden)).replace('.', ',') + ' Std.')
      ])
    ]);
    box.setzen = setzen;
    return box;
  }

  function regionKarte() {
    var select = el('select', { id: 'bundesland-ergebnis', class: 'bundesland' });
    Kompass.auswahlFuellen(el, select);
    select.addEventListener('change', regionWaehlen);
    var plzFeld = el('input', { type: 'text', id: 'plz-ergebnis', class: 'plz schmal', inputmode: 'numeric', maxlength: '5', autocomplete: 'postal-code', 'aria-describedby': 'plz-stand-ergebnis' });
    plzFeld.addEventListener('input', plzEingabe);
    var k = karte('h-region', 'Anlaufstellen in Ihrer Region', [
      el('div', { class: 'feld' }, [
        el('label', { for: 'plz-ergebnis', text: 'Ihre Postleitzahl' }),
        plzFeld,
        el('p', { class: 'klein plz-stand', id: 'plz-stand-ergebnis', role: 'status' })
      ]),
      el('div', { class: 'feld' }, [el('label', { for: 'bundesland-ergebnis', text: 'Oder wählen Sie Ihr Bundesland oder Land' }), select]),
      el('div', { class: 'anlaufstellen' }),
      el('p', { class: 'klein' }, ['Postleitzahlen: © ',
        el('a', { href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener noreferrer', text: 'OpenStreetMap-Mitwirkende' }),
        ', Lizenz ODbL.'])
    ]);
    k.classList.add('kein-druck');
    return k;
  }

  function hoeheAnpassen(feld) {
    if (feld.offsetParent === null) return;
    feld.style.height = 'auto';
    feld.style.height = (feld.scrollHeight + 4) + 'px';
  }

  /** Bearbeitbarer Text mit Kopierknopf. Eigene Änderungen bleiben erhalten. */
  function textBlock(schluessel, beschriftung, vorlage, zaehler) {
    var id = 'text-' + schluessel;
    var gemerkt = zustand.bearbeitet[schluessel];
    var feld = el('textarea', { id: id, class: 'entwurf kein-druck', spellcheck: 'true' });
    var druck = el('p', { class: 'nur-druck druck-text' });
    var anzeige = zaehler ? el('p', { class: 'klein zaehler kein-druck' }) : null;
    var veraltet = el('div', { class: 'veraltet kein-druck' }, [
      el('p', { text: 'Ihre Angaben haben sich geändert. Sie sehen noch Ihre bearbeitete Fassung.' })
    ]);
    var neuKnopf = el('button', { type: 'button', class: 'knopf zweit', text: 'Neue Vorlage übernehmen' });
    veraltet.appendChild(neuKnopf);

    function aktualisieren() {
      druck.textContent = feld.value;
      feld.rows = 2;
      hoeheAnpassen(feld);
      if (anzeige) zaehler(anzeige, feld.value);
    }

    function setzen() {
      var e = zustand.bearbeitet[schluessel];
      feld.value = e ? e.text : vorlage;
      veraltet.hidden = !e || e.basis === vorlage;
      aktualisieren();
    }

    feld.value = gemerkt ? gemerkt.text : vorlage;
    veraltet.hidden = !gemerkt || gemerkt.basis === vorlage;

    feld.addEventListener('input', function () {
      if (feld.value === vorlage) delete zustand.bearbeitet[schluessel];
      else {
        var basis = zustand.bearbeitet[schluessel] ? zustand.bearbeitet[schluessel].basis : vorlage;
        zustand.bearbeitet[schluessel] = { text: feld.value, basis: basis };
      }
      speichern();
      aktualisieren();
    });
    neuKnopf.addEventListener('click', function () {
      delete zustand.bearbeitet[schluessel];
      speichern();
      setzen();
      feld.focus();
    });

    var block = el('div', { class: 'textblock' }, [
      el('label', { for: id, class: 'kein-druck klein', text: beschriftung + ' (Sie können den Text anpassen)' }),
      feld,
      druck,
      anzeige,
      veraltet,
      kopierKnopf('Kopieren', function () { return feld.value; }, beschriftung)
    ]);
    block.aktualisieren = aktualisieren;
    return block;
  }

  function umschalter(name, legende, optionen, wert, beiWahl) {
    var f = el('fieldset', { class: 'umschalter kein-druck' }, [el('legend', { class: 'klein', text: legende })]);
    optionen.forEach(function (o) {
      var r = el('input', { type: 'radio', name: name, value: String(o[0]) });
      r.checked = String(o[0]) === String(wert);
      r.addEventListener('change', function () { beiWahl(o[0]); });
      f.appendChild(el('label', {}, [r, el('span', { text: o[1] })]));
    });
    return f;
  }

  function karte(id, titel, kinder) {
    var symbol = { 'h-satz': 'satz', 'h-orte': 'ziel', 'h-nachrichten': 'nachricht', 'h-recht': 'schild', 'h-zahlen': 'euro', 'h-plan': 'kalender', 'h-foerderung': 'euro', 'h-region': 'kompass' }[id];
    return el('section', { class: 'karte', 'aria-labelledby': id }, [el('h2', { id: id, tabindex: '-1', class: 'mit-symbol i-' + symbol, text: titel })].concat(kinder));
  }

  function nachrichtKarte(nr, titel, erklaerung, schluessel, vorlage, schalter, zaehler) {
    var halter = el('div');
    function bauen() {
      var block = textBlock(schluessel(), titel, vorlage(), zaehler);
      halter.replaceChildren(block);
      block.aktualisieren();
    }
    var teile = [el('h3', { text: nr + '. ' + titel }), el('p', { class: 'klein', text: erklaerung })];
    if (schalter) teile.push(schalter(bauen));
    teile.push(halter);
    var box = el('div', { class: 'nachricht' }, teile);
    box.bauen = bauen;
    return box;
  }

  function naechsterMontag() {
    var d = new Date();
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function herunterladen(name, typ, inhalt) {
    var adresse = URL.createObjectURL(new Blob([inhalt], { type: typ }));
    var a = el('a', { href: adresse, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(adresse); }, 60000);
  }

  function kalenderBlock(wochen) {
    var feld = el('input', { type: 'date', id: 'kalender-start' });
    feld.value = zustand.angaben.start || naechsterMontag();
    feld.addEventListener('change', function () {
      zustand.angaben.start = feld.value;
      speichern();
    });
    var knopf = el('button', { type: 'button', class: 'knopf zweit', text: 'In meinen Kalender' });
    knopf.addEventListener('click', function () {
      var datei = Kalender.erstellen(wochen, feld.value, new Date());
      if (!datei) {
        melden('Bitte wählen Sie ein Startdatum.');
        feld.focus();
        return;
      }
      herunterladen('erste-10-kunden-plan.ics', 'text/calendar;charset=utf-8', datei);
      melden('Kalenderdatei erstellt. Öffnen Sie sie mit Ihrem Kalender.');
    });
    return el('div', { class: 'kalender kein-druck' }, [
      el('div', { class: 'feld' }, [el('label', { for: 'kalender-start', text: 'Startdatum Ihres Plans' }), feld]),
      knopf,
      el('p', { class: 'klein', text: 'Vier ganztägige Termine, je einer am ersten Tag jeder Woche, mit den Aufgaben im Text. Die Datei entsteht auf Ihrem Gerät.' })
    ]);
  }

  /** Gibt nur die Adresse der Seite weiter, nie Eingaben. */
  function weiterempfehlen() {
    var adresse = window.location.origin + window.location.pathname;
    if (!navigator.share) {
      kopieren(adresse);
      return;
    }
    navigator.share({ title: 'Erste-10-Kunden-Planer', url: adresse }).catch(function (fehler) {
      if (!fehler || fehler.name !== 'AbortError') kopieren(adresse);
    });
  }

  function fundortText(liste) {
    return liste.map(function (f) { return '• ' + f.titel + ': ' + f.text; }).join('\n');
  }

  function planText(wochen) {
    return wochen.map(function (w) {
      return 'Woche ' + w.nr + ' (' + w.tage + '): ' + w.titel + '\n' + w.aufgaben.map(function (t) {
        return (zustand.erledigt[t.id] ? '[x] ' : '[ ] ') + t.text + ' (' + Plan.dauer(t.minuten) + ')';
      }).join('\n');
    }).join('\n\n');
  }

  function wert(schluessel) {
    var t = $('text-' + schluessel);
    return t ? t.value : '';
  }

  function ergebnisBauen() {
    var a = zustand.angaben;
    var o = zustand.optionen;
    var wurzel = $('ergebnis');
    var fundorte = Texte.fundorte(a);
    var r = a.rechnung === 'aus' ? null : Rechner.berechnen(a);
    var wochen = Plan.erstellen(a, r);
    var stunden = String(Plan.stundenZahl(a.stunden)).replace('.', ',');

    var kopf = el('div', { class: 'ergebnis-kopf' }, [
      el('h1', { id: 'ergebnis-titel', tabindex: '-1', text: 'Ihr Plan für die ersten 10 Kunden' }),
      el('p', { class: 'lead kein-druck', text: 'Passen Sie die Texte an, haken Sie Aufgaben ab und speichern Sie das Ganze als PDF.' })
    ]);

    function pdfKnopf() {
      var b = el('button', { type: 'button', class: 'knopf haupt', text: 'Als PDF speichern' });
      b.addEventListener('click', function () { window.print(); });
      return b;
    }

    var aktionen = el('div', { class: 'aktionen kein-druck' }, [
      pdfKnopf(),
      kopierKnopf('Alles kopieren', function () {
        return [
          'MEIN PLAN FÜR DIE ERSTEN 10 KUNDEN',
          'Positionierung\n' + wert('positionierung'),
          r ? Zahlen.alsText(r, a) : null,
          'Wo ich meine Zielkunden finde\n' + fundortText(fundorte),
          'Nachricht an Bekannte\n' + wert('bekannte-' + o.anredeBekannte),
          'LinkedIn-Kontaktanfrage\n' + wert('anfrage-' + o.limit),
          'Nachfassen\n' + wert('nachfassen-' + o.anredeNachfassen),
          '30-Tage-Plan\n\n' + planText(wochen)
        ].filter(Boolean).join('\n\n');
      }),
      el('a', { class: 'knopf zweit', href: '#schritt-1', text: 'Angaben ändern' })
    ]);
    // iPadOS meldet sich als Mac, hat aber einen Touchscreen.
    var apfelMobil = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var pdfHilfe = el('p', { class: 'klein kein-druck', id: 'pdf-hilfe', text: (apfelMobil
      ? 'Für das PDF ziehen Sie im Druckfenster die Vorschau mit zwei Fingern auseinander, tippen dann auf „Teilen“ und wählen „In Dateien sichern“.'
      : 'Für das PDF wählen Sie im Druckfenster als Ziel „Als PDF speichern“.') +
      ' Reagiert der Knopf nicht, öffnen Sie die Seite direkt in Safari oder Chrome.' });

    var positionierung = textBlock('positionierung', 'Positionierungssatz', Texte.positionierung(a));
    var karteSatz = karte('h-satz', 'Ihr Positionierungssatz', [positionierung]);

    var karteOrte = karte('h-orte', 'Hier finden Sie Ihre Zielkunden', [
      el('ul', { class: 'fundorte' }, fundorte.map(function (f) {
        return el('li', {}, [el('strong', { text: f.titel }), el('span', { text: f.text })]);
      })),
      kopierKnopf('Liste kopieren', function () { return fundortText(fundorte); })
    ]);

    var n1 = nachrichtKarte(1, 'Nachricht an Bekannte',
      'Persönlich an Menschen, die Sie kennen. Ergänzen Sie einen Satz, der nur zu dieser Person passt.',
      function () { return 'bekannte-' + o.anredeBekannte; },
      function () { return Texte.nachrichtBekannte(a, o.anredeBekannte); },
      function (neu) {
        return umschalter('anredeBekannte', 'Anrede', [['du', 'Du'], ['sie', 'Sie']], o.anredeBekannte, function (v) {
          o.anredeBekannte = v; speichern(); neu();
        });
      });

    var n2 = nachrichtKarte(2, 'LinkedIn-Kontaktanfrage',
      'Bewusst ohne Verkaufsangebot. LinkedIns Hilfeseite nannte am 22.12.2026 für die Notiz 200 Zeichen; mit kostenlosem Konto waren 3 persönliche Notizen pro Monat möglich. Die längere Fassung nutzen Sie nur, wenn Ihr Konto mehr Zeichen zulässt.',
      function () { return 'anfrage-' + o.limit; },
      function () { return Texte.nachrichtAnfrage(a, o.limit); },
      function (neu) {
        return umschalter('limit', 'Höchstens', [[200, '200 Zeichen'], [300, '300 Zeichen']], o.limit, function (v) {
          o.limit = v; speichern(); neu();
        });
      },
      function (anzeige, text) {
        var lang = Texte.laenge(text);
        var zuLang = Texte.anfrageLaenge(text) > o.limit;
        var mitName = text.indexOf('[Name]') >= 0;
        anzeige.textContent = lang + ' von ' + o.limit + ' Zeichen' +
          (mitName ? ' (rechnen Sie für den Namen bis zu ' + Texte.NAME_PLATZ + ' Zeichen)' : '') +
          (zuLang ? ' – zu lang, bitte kürzen' : '');
        anzeige.classList.toggle('zu-lang', zuLang);
      });

    var n3 = nachrichtKarte(3, 'Nachfassen',
      'Nach etwa 5 bis 7 Tagen, nur einmal und nur bei Menschen, die Sie kennen oder die mit Ihnen in Kontakt stehen.',
      function () { return 'nachfassen-' + o.anredeNachfassen; },
      function () { return Texte.nachrichtNachfassen(a, o.anredeNachfassen); },
      function (neu) {
        return umschalter('anredeNachfassen', 'Anrede', [['du', 'Du'], ['sie', 'Sie']], o.anredeNachfassen, function (v) {
          o.anredeNachfassen = v; speichern(); neu();
        });
      });

    var karteNachrichten = karte('h-nachrichten', 'Drei Nachrichtenentwürfe', [n1, n2, n3]);

    var recht = karte('h-recht', 'Bevor Sie senden', [
      el('ul', { class: 'recht' }, [
        el('li', {}, ['Diese App verschickt nichts. Sie kopieren die Texte und senden selbst.']),
        el('li', {}, [
          el('strong', { text: 'LinkedIn: ' }),
          'Die Nutzungsbedingungen (Abschnitt 8.2) untersagen unter anderem Bots und andere nicht autorisierte automatisierte Methoden, um Kontakte hinzuzufügen oder Nachrichten zu senden. Bei Verstößen kann LinkedIn Ihr Konto einschränken. ',
          el('a', { href: 'https://www.linkedin.com/legal/user-agreement', rel: 'noopener noreferrer', target: '_blank', text: 'Nutzungsbedingungen lesen' })
        ]),
        el('li', {}, [
          el('strong', { text: 'E-Mail-Werbung (§ 7 UWG): ' }),
          'Ohne vorherige ausdrückliche Einwilligung ist sie unzulässig, auch gegenüber Unternehmen. Für Bestandskunden gibt es eine eng begrenzte Ausnahme. Behandeln Sie Werbung per Direktnachricht vorsichtshalber genauso.'
        ]),
        el('li', {}, [
          el('strong', { text: 'Anrufe: ' }),
          'Privatpersonen dürfen Sie zu Werbezwecken nur mit ausdrücklicher Einwilligung anrufen, Unternehmen nur, wenn Sie deren Einverständnis zumindest vermuten dürfen. ',
          el('a', { href: 'https://www.gesetze-im-internet.de/uwg_2004/__7.html', rel: 'noopener noreferrer', target: '_blank', text: 'Gesetzestext § 7 UWG' })
        ]),
        el('li', {}, ['Das ist ein Hinweis für Deutschland und keine Rechtsberatung. In Österreich und der Schweiz gelten eigene Regeln.'])
      ])
    ]);

    var ueber = uebersicht(a, r, wochen);

    var wochenBloecke = wochen.map(function (w) {
      var stand = el('p', { class: 'klein' });
      function standSetzen() {
        var fertig = w.aufgaben.filter(function (t) { return zustand.erledigt[t.id]; }).length;
        stand.textContent = w.tage + ' · ' + Plan.dauer(w.minuten) + ' eingeplant · ' + fertig + ' von ' + w.aufgaben.length + ' erledigt';
      }
      var liste = el('ul', { class: 'aufgaben' }, w.aufgaben.map(function (t) {
        var box = el('input', { type: 'checkbox' });
        box.checked = !!zustand.erledigt[t.id];
        box.addEventListener('change', function () {
          if (box.checked) zustand.erledigt[t.id] = true;
          else delete zustand.erledigt[t.id];
          speichern();
          standSetzen();
          ueber.setzen();
          if (box.checked && w.aufgaben.every(function (x) { return zustand.erledigt[x.id]; })) melden('Woche ' + w.nr + ' geschafft. Stark!');
        });
        return el('li', {}, [el('label', { class: 'wahl' }, [box, el('span', {}, [
          el('span', { class: 'aufgabe-text', text: t.text }),
          el('span', { class: 'dauer', text: Plan.dauer(t.minuten) })
        ])])]);
      }));
      standSetzen();
      var frei = w.budget - w.minuten;
      var puffer = frei >= 60
        ? el('p', { class: 'klein', text: 'Nicht verplant: ' + Plan.dauer(frei) + '. Nutzen Sie die Zeit für die Vorbereitung Ihrer Gespräche oder für erste Aufträge.' })
        : null;
      return el('div', { class: 'woche' }, [el('h3', { text: 'Woche ' + w.nr + ': ' + w.titel }), stand, liste, puffer]);
    });

    var karteWochen = karte('h-plan', 'Ihr 30-Tage-Plan', [
      el('p', { text: 'Berechnet für ' + stunden + (stunden === '1' ? ' Stunde' : ' Stunden') + ' pro Woche. Die Zeiten sind Richtwerte.' }),
      r ? el('p', { class: 'ziel-zeile', text: 'Aus Ihrer Rechnung: mindestens ' + r.stundensatz + ' € netto pro Stunde und etwa ' + r.kunden + (r.kunden === 1 ? ' Kunde' : ' Kunden') + ' pro Jahr. ' + (r.kunden > 10 ? 'Die ersten 10 sind Ihr erstes Etappenziel.' : 'Mit Ihren ersten 10 Kunden hätten Sie diese Zahl erreicht.') }) : null,
      el('p', { class: 'klein', text: 'Der Plan garantiert keine 10 Kunden in 30 Tagen. Wie schnell es geht, hängt von Angebot, Preis und Markt ab. Wiederholen Sie die Wochen 2 bis 4, bis Sie Ihr Ziel erreicht haben.' })
    ].filter(Boolean).concat(wochenBloecke, [
      kopierKnopf('Plan kopieren', function () { return planText(wochen); }),
      kalenderBlock(wochen)
    ]));

    var karteFoerderung = karte('h-foerderung', 'Förderung, die in Frage kommt', [el('div', { id: 'foerderung-inhalt' })]);

    var empfehlen = el('button', { type: 'button', class: 'knopf zweit', text: 'Planer weiterempfehlen' });
    empfehlen.addEventListener('click', weiterempfehlen);

    var teaser = el('aside', { class: 'teaser kein-druck', 'aria-label': 'Hinweis auf unser Angebot' }, [
      el('p', {}, [
        'Sie knüpfen Ihre Kontakte vor allem über LinkedIn? Schauen Sie sich unser ',
        el('a', { href: OUTREACH, rel: 'noopener noreferrer', target: '_blank', text: 'LinkedIn-Outreach-Tool' }),
        ' an.'
      ]),
      el('p', { class: 'klein', text: 'Auch mit Zusatzwerkzeugen gelten die LinkedIn-Nutzungsbedingungen.' })
    ]);

    var schluss = el('div', { class: 'aktionen kein-druck' }, [pdfKnopf()]);
    var weitergeben = el('div', { class: 'aktionen kein-druck' }, [empfehlen]);

    var karteZahlen = karte('h-zahlen', 'Ihr Stundensatz und Ihre Zahlen für 2027', Zahlen.bauen(el, r, a));

    // Die Seite ist lang: Sprungknöpfe statt Links, weil der Hash die Ansicht steuert.
    var sprung = el('nav', { class: 'sprung kein-druck', 'aria-label': 'Abschnitte Ihres Plans' }, [
      ['h-satz', 'Satz'], ['h-orte', 'Zielkunden'], ['h-nachrichten', 'Nachrichten'], ['h-zahlen', 'Zahlen'], ['h-plan', '30-Tage-Plan'], ['h-foerderung', 'Förderung'], ['h-region', 'Region']
    ].map(function (z) {
      var b = el('button', { type: 'button', class: 'chip', text: z[1] });
      b.addEventListener('click', function () {
        $(z[0]).parentNode.scrollIntoView();
        $(z[0]).focus({ preventScroll: true });
      });
      return b;
    }));

    wurzel.replaceChildren(kopf, ueber, aktionen, pdfHilfe, sprung, karteSatz, karteOrte, karteNachrichten, recht, karteZahlen, karteWochen, schluss, karteFoerderung, regionKarte(), weitergeben, teaser);

    positionierung.aktualisieren();
    n1.bauen();
    n2.bauen();
    n3.bauen();
    regionZeigen();
    if (!window.PLZDATEN) plzNachschlagen();
  }

  // ---------- Ereignisse ----------

  function eingabe(ereignis) {
    var t = ereignis.target;
    fehlerEntfernen(t.name === 'kontakte' ? 'kontakte' : t.name);
    if (t.name === 'kontakte' && t.checked) {
      form.querySelectorAll('input[name="kontakte"]').forEach(function (c) {
        if (c !== t && (t.value === 'keine' || c.value === 'keine')) c.checked = false;
      });
    }
    zustandAusFormular();
    abhaengigeFelder();
    speichern();
  }

  // Eingabetaste (Handy-Tastatur): erst zum nächsten offenen Pflichtfeld, nicht sofort Fehler zeigen.
  form.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key !== 'Enter' || e.isComposing || t.tagName !== 'INPUT' || t.type !== 'text') return;
    zustandAusFormular();
    var offen = Object.keys(pruefen(aktuellerSchritt())).map($).filter(function (n) {
      return n && n !== t && (n.tagName === 'INPUT' || n.tagName === 'SELECT') && !n.value &&
        (t.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    if (offen.length) {
      e.preventDefault();
      offen[0].focus();
    }
  });
  form.addEventListener('input', eingabe);
  form.addEventListener('change', eingabe);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    zustandAusFormular();
    var s = aktuellerSchritt();
    var fehler = pruefen(s);
    fehlerZeigen(fehler);
    if (Object.keys(fehler).length) return;
    if (s === SCHRITTE.length) zustand.angaben.rechnung = '';
    speichern();
    gehen(s === SCHRITTE.length ? 'ergebnis' : s + 1);
  });

  $('ohne-rechnung').addEventListener('click', function () {
    zustandAusFormular();
    zustand.angaben.rechnung = 'aus';
    speichern();
    gehen('ergebnis');
  });

  $('zurueck').addEventListener('click', function () {
    gehen(Math.max(1, aktuellerSchritt() - 1));
  });

  document.querySelectorAll('.chip[data-stunden]').forEach(function (c) {
    c.addEventListener('click', function () {
      $('stunden').value = c.dataset.stunden;
      fehlerEntfernen('stunden');
      zustandAusFormular();
      abhaengigeFelder();
      speichern();
    });
  });

  $('loeschen').addEventListener('click', function () {
    if (!window.confirm('Wirklich alle Eingaben, Texte und Häkchen auf diesem Gerät löschen?')) return;
    try { window.localStorage.removeItem(SPEICHER); } catch (e) { /* nichts gespeichert */ }
    zustand = leererZustand();
    formularAusZustand();
    $('ergebnis').replaceChildren();
    gehen('start');
    melden('Alles gelöscht.');
  });

  // Der Sprunglink darf den Hash und damit die Ansicht nicht ändern.
  document.querySelector('.skip').addEventListener('click', function (e) {
    e.preventDefault();
    $('inhalt').focus();
  });

  // Nach dem Drehen des Geräts brauchen die Textfelder eine neue Höhe.
  var breiteZuletzt = document.documentElement.clientWidth;
  window.addEventListener('resize', function () {
    if (document.documentElement.clientWidth === breiteZuletzt) return;
    breiteZuletzt = document.documentElement.clientWidth;
    document.querySelectorAll('textarea.entwurf').forEach(hoeheAnpassen);
  });
  window.addEventListener('hashchange', function () { anzeigen(true); });
  window.addEventListener('beforeprint', function () { if (ziel() === 'ergebnis') document.title = 'Mein Plan für die ersten 10 Kunden'; });
  Kompass.auswahlFuellen(el, $('bundesland'));
  $('bundesland').addEventListener('change', regionWaehlen);
  $('plz').addEventListener('input', plzEingabe);
  document.querySelectorAll('[data-ziel]').forEach(function (b) {
    b.addEventListener('click', function () { hinscrollen(b.dataset.ziel); });
  });

  auswahlFuellen();
  zustand = laden();
  formularAusZustand();
  // Wer schon einen vollständigen Plan hat, landet beim nächsten Besuch direkt dort.
  if (!window.location.hash && !ersterFehlerSchritt(PFLICHT)) window.history.replaceState(null, '', '#ergebnis');
  anzeigen(false);
})();
