/*
 * 30-Tage-Plan. Jede Woche passt in die verfügbaren Stunden.
 * Die Minutenangaben sind Richtwerte für die Planung, keine Messwerte.
 */
(function (root) {
  'use strict';

  var Texte = typeof module !== 'undefined' && module.exports ? require('./texte.js') : root.Texte;

  var STUNDEN_MIN = 1;
  var STUNDEN_MAX = 60;

  function mehrzahl(n, eins, viele) {
    return n === 1 ? eins : viele.replace('{n}', n);
  }

  // Feste Aufgabe: { id, min, text }
  // Skalierbare Aufgabe: { id, einheit, von, bis, text(n) }
  function wochen(a, r) {
    var kundenziel = r && r.kunden > 10 ? r.kunden : 10;
    var rolle = Texte.rolleName(a);
    var thema = Texte.saeubern(a.ziel, Texte.MAX.ziel) || 'Ihr Thema';
    var ohneKontakte = String(a.anzahl) === '0' || (a.kontakte || []).indexOf('keine') >= 0;
    var neben = a.modus === 'neben';
    var stunden = stundenZahl(a.stunden) || STUNDEN_MIN;
    // Mit mehr Zeit sind mehr Gespräche möglich, bis zu einer Obergrenze.
    var mehrGespraeche = Math.min(12, Math.floor(stunden / 2));
    // Nicht mehr Anschreiben verlangen, als Personen einfallen.
    var maxBekannte = { '5': 5, '15': 15 }[String(a.anzahl)] || 20;

    function gespraeche(id, bis, von) {
      return {
        id: id, einheit: 45, von: von || 1, bis: bis,
        text: function (n) {
          return mehrzahl(n, '1 Kennenlerngespräch führen: zuhören und nach dem Problem fragen',
            '{n} Kennenlerngespräche führen: zuhören und nach dem Problem fragen');
        }
      };
    }
    function anfragen(id) {
      return {
        id: id, einheit: 4, von: 3, bis: 20,
        text: function (n) {
          return mehrzahl(n, '1 Kontaktanfrage auf LinkedIn von Hand senden',
            '{n} Kontaktanfragen auf LinkedIn einzeln von Hand senden (Entwurf 2 für die wichtigsten)');
        }
      };
    }
    var beitrag = { id: '', min: 40, text: 'Einen kurzen LinkedIn-Beitrag zum Thema „' + thema + '“ veröffentlichen' };
    function beitragIn(id) {
      return { id: id, min: beitrag.min, text: beitrag.text };
    }

    var woche1 = [];
    if (neben) {
      woche1.push({ id: 'w1-vertrag', min: 20, text: 'Arbeitsvertrag prüfen: Müssen Sie die Nebentätigkeit anzeigen oder genehmigen lassen? Gibt es ein Wettbewerbsverbot?' });
    }
    woche1.push({ id: 'w1-satz', min: 15, text: 'Positionierungssatz anpassen und 2 Personen fragen, ob sie ihn sofort verstehen' });
    if (ohneKontakte) {
      woche1.push({
        id: 'w1-orte', einheit: 10, von: 2, bis: 8,
        text: function (n) { return mehrzahl(n, 'Ein Treffen oder eine Gruppe aus Ihrer Fundortliste heraussuchen und den Termin notieren', '{n} Verbände, Treffen oder Gruppen aus Ihrer Fundortliste heraussuchen und Termine notieren'); }
      });
      woche1.push({
        id: 'w1-liste', einheit: 4, von: 5, bis: 30,
        text: function (n) { return mehrzahl(n, '1 Person aufschreiben, die Ihre Zielkunden kennen könnte', '{n} Personen aufschreiben, die Ihre Zielkunden kennen könnten'); }
      });
    } else {
      woche1.push({
        id: 'w1-liste', einheit: 2, von: 5, bis: 50,
        text: function (n) { return mehrzahl(n, 'Kontaktliste anlegen: 1 Name', 'Kontaktliste anlegen: {n} Namen von Bekannten sammeln'); }
      });
      woche1.push({
        id: 'w1-bekannte', einheit: 8, von: 2, bis: maxBekannte,
        text: function (n) { return mehrzahl(n, '1 Bekannten persönlich schreiben (Entwurf 1 anpassen)', '{n} Bekannte persönlich anschreiben (Entwurf 1 anpassen)'); }
      });
    }
    if (r) {
      woche1.push({ id: 'w1-preis', min: 20, text: 'Preis festlegen: Ihr Angebot mit mindestens ' + r.stundensatz + ' € netto pro Stunde kalkulieren' });
    }
    woche1.push({ id: 'w1-profil', min: 30, text: 'LinkedIn-Profil: Slogan und Info-Text mit Ihrem Positionierungssatz aktualisieren' });
    if (!ohneKontakte) woche1.push(gespraeche('w1-gespraeche', Math.min(6, maxBekannte)));

    var woche2 = [
      {
        id: 'w2-zielliste', einheit: 6, von: 3, bis: 30,
        text: function (n) { return mehrzahl(n, '1 passenden Zielkunden recherchieren und die Ansprechperson notieren (' + rolle + ')', '{n} passende Zielkunden recherchieren und die Ansprechperson notieren (' + rolle + ')'); }
      },
      anfragen('w2-anfragen'),
      ohneKontakte ? null : { id: 'w2-nachhaken', min: 15, text: 'Freundlich bei Bekannten nachfragen, die noch nicht geantwortet haben (Entwurf 3)' },
      gespraeche('w2-gespraeche', stunden >= 8 ? mehrGespraeche : 3),
      beitragIn('w2-beitrag')
    ].filter(Boolean);

    var woche3 = [
      {
        id: 'w3-nachfassen', einheit: 5, von: 2, bis: 20,
        text: function (n) { return mehrzahl(n, 'Bei 1 Kontakt nachfassen, der Ihre Anfrage angenommen oder Interesse gezeigt hat', 'Bei {n} Kontakten nachfassen, die Ihre Anfrage angenommen oder Interesse gezeigt haben'); }
      },
      gespraeche('w3-gespraeche', Math.max(6, mehrGespraeche), 2),
      { id: 'w3-empfehlung', min: 10, text: 'Nach jedem guten Gespräch um eine Empfehlung bitten' },
      anfragen('w3-anfragen'),
      { id: 'w3-treffen', min: 150, text: 'Ein Treffen oder eine Veranstaltung Ihrer Zielgruppe besuchen' },
      beitragIn('w3-beitrag')
    ];

    var woche4 = [
      {
        id: 'w4-angebote', einheit: 45, von: 1, bis: 5,
        text: function (n) { var preis = r ? ' (Basis: mindestens ' + r.stundensatz + ' € pro Stunde)' : '';
          return mehrzahl(n, '1 schriftliches Angebot für einen Interessenten erstellen', '{n} schriftliche Angebote für Interessenten erstellen') + preis; }
      },
      { id: 'w4-auswerten', min: 15, text: 'Auswerten: Welcher Weg hat Antworten und Gespräche gebracht? Diesen Weg verstärken.' },
      { id: 'w4-naechste', min: 10, text: 'Nächste 30 Tage planen: Wochen 2 bis 4 wiederholen, bis Sie ' + kundenziel + ' Kunden haben' },
      {
        id: 'w4-nachfassen', einheit: 8, von: 2, bis: 15,
        text: function (n) { return mehrzahl(n, 'Zu 1 offenen Angebot oder Gespräch nachfassen', 'Zu {n} offenen Angeboten oder Gesprächen nachfassen'); }
      },
      gespraeche('w4-gespraeche', Math.max(6, mehrGespraeche)),
      { id: 'w4-rueckmeldung', min: 15, text: 'Erste Kunden um eine Rückmeldung bitten, die Sie mit deren Erlaubnis zeigen dürfen' },
      anfragen('w4-anfragen')
    ];

    return [
      { nr: 1, tage: 'Tag 1 bis 7', titel: 'Grundlagen und Bekannte', kandidaten: woche1 },
      { nr: 2, tage: 'Tag 8 bis 14', titel: 'Neue Kontakte knüpfen', kandidaten: woche2 },
      { nr: 3, tage: 'Tag 15 bis 21', titel: 'Gespräche führen', kandidaten: woche3 },
      { nr: 4, tage: 'Tag 22 bis 30', titel: 'Angebote und Auswertung', kandidaten: woche4 }
    ];
  }

  /** Füllt eine Woche: erst nach Priorität das Minimum, dann reihum mehr. */
  function fuellen(kandidaten, budget) {
    var rest = budget;
    var gewaehlt = [];
    kandidaten.forEach(function (k) {
      if (k.einheit) {
        var n = Math.min(k.von, Math.floor(rest / k.einheit));
        if (n < 1) return;
        gewaehlt.push({ k: k, n: n });
        rest -= n * k.einheit;
      } else if (k.min <= rest) {
        gewaehlt.push({ k: k, n: 0 });
        rest -= k.min;
      }
    });
    var weiter = true;
    while (weiter) {
      weiter = false;
      gewaehlt.forEach(function (g) {
        if (g.k.einheit && g.n < g.k.bis && g.k.einheit <= rest) {
          g.n += 1;
          rest -= g.k.einheit;
          weiter = true;
        }
      });
    }
    return gewaehlt.map(function (g) {
      return {
        id: g.k.id,
        text: g.k.einheit ? g.k.text(g.n) : g.k.text,
        minuten: g.k.einheit ? g.n * g.k.einheit : g.k.min,
        anzahl: g.n
      };
    });
  }

  function stundenZahl(wert) {
    var n = typeof wert === 'number' ? wert : parseFloat(String(wert).trim().replace(',', '.'));
    if (!isFinite(n) || n < STUNDEN_MIN || n > STUNDEN_MAX) return null;
    return n;
  }

  /**
   * a = Angaben, r = Ergebnis des Rechners (oder null). Aufgaben, die vor den
   * Angeboten erledigt sein müssen, rücken bei wenig Zeit in Woche 2 nach.
   */
  function erstellen(a, r) {
    var stunden = stundenZahl(a.stunden) || STUNDEN_MIN;
    var budget = Math.floor(stunden * 60);
    var nachzuholen = [];
    return wochen(a, r).map(function (w) {
      var aufgaben = fuellen(nachzuholen.concat(w.kandidaten), budget);
      nachzuholen = [];
      if (w.nr === 1) {
        nachzuholen = w.kandidaten.filter(function (k) {
          return (k.id === 'w1-preis' || k.id === 'w1-profil') && !aufgaben.some(function (t) { return t.id === k.id; });
        });
      }
      return {
        nr: w.nr,
        tage: w.tage,
        titel: w.titel,
        aufgaben: aufgaben,
        minuten: aufgaben.reduce(function (s, t) { return s + t.minuten; }, 0),
        budget: budget
      };
    });
  }

  function dauer(minuten) {
    if (minuten < 60) return 'ca. ' + minuten + ' Min.';
    var h = Math.round(minuten / 6) / 10;
    return 'ca. ' + String(h).replace('.', ',') + ' Std.';
  }

  var api = {
    STUNDEN_MIN: STUNDEN_MIN,
    STUNDEN_MAX: STUNDEN_MAX,
    stundenZahl: stundenZahl,
    erstellen: erstellen,
    dauer: dauer
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Plan = api;
})(this);
