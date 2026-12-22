/* Anlaufstellen nach Postleitzahl oder Bundesland. Die Auswahl bleibt im Browser, es wird nichts abgefragt. */
(function (global) {
  'use strict';

  var R = global.Regionen;

  function finden(id) {
    return R.laender.concat(R.ausland).filter(function (l) { return l.id === id; })[0] || null;
  }

  function auswahlFuellen(el, select) {
    select.appendChild(el('option', { value: '', text: 'Bitte wählen' }));
    R.laender.forEach(function (l) { select.appendChild(el('option', { value: l.id, text: l.name })); });
    var gruppe = el('optgroup', { label: 'Außerhalb Deutschlands' });
    R.ausland.forEach(function (l) { gruppe.appendChild(el('option', { value: l.id, text: l.name })); });
    select.appendChild(gruppe);
  }

  function liste(el, eintraege) {
    return el('ul', { class: 'stellen' }, eintraege.map(function (e) {
      return el('li', {}, [el('a', { class: 'stelle', href: e.url, target: '_blank', rel: 'noopener noreferrer' }, [
        el('strong', { text: e.titel }), el('span', { text: e.text })
      ])]);
    }));
  }

  function gruppe(el, titel, hinweis, eintraege) {
    return el('div', { class: 'stellen-gruppe' }, [
      el('h3', { text: titel }), hinweis ? el('p', { class: 'klein', text: hinweis }) : null, liste(el, eintraege)
    ]);
  }

  function kammer(v) { return { titel: v[1], text: v[0], url: v[2] }; }
  function stelle(v) { return { titel: v[0], text: v[2], url: v[1] }; }

  var S = global.Stand;
  var FUSION = S.FUSION_ALT;
  // Wo die bisherigen Kammern sitzen; nach dem Zusammenschluss bleiben ihre Websites der Weg vor Ort.
  var BISHER = ['Braunschweig und Lüneburg', 'Hildesheim'];

  function fusionText() {
    var beide = 'Braunschweig-Lüneburg-Stade und Hildesheim-Südniedersachsen';
    return S.fusioniert()
      ? 'Seit dem 1. Januar 2027 sind die Handwerkskammern ' + beide + ' zur ' + S.FUSION_NEU + ' zusammengeschlossen. Die Links führen zu den Websites der bisherigen Kammern.'
      : 'Zum 1. Januar 2027 schließen sich die Handwerkskammern ' + beide + ' zur ' + S.FUSION_NEU + ' zusammen.';
  }

  /** Die zusammengeschlossene Kammer als ein Eintrag, mit den bisherigen Websites der genannten Gebiete. */
  function fusionsEintrag(el, alteNamen, l, klasse) {
    var links = alteNamen.map(function (alt) {
      var v = l.hwk.filter(function (x) { return x[0] === alt; })[0];
      return el('a', { class: 'quelle tippziel', href: v[2], target: '_blank', rel: 'noopener noreferrer',
        text: 'Website ' + BISHER[FUSION.indexOf(alt)] });
    });
    links.push(el('a', { class: 'quelle tippziel', href: S.FUSION_QUELLE, target: '_blank', rel: 'noopener noreferrer',
      text: 'Bezirk laut Datenblatt der Kammer' }));
    return el('li', { class: klasse }, [
      el('div', { class: 'stelle' }, [
        el('strong', { text: S.FUSION_NEU }),
        el('span', { text: 'Handwerkskammer, Verwaltungssitze Braunschweig, Hildesheim, Lüneburg' })
      ])
    ].concat(links));
  }

  // Was die Satzungen und Verordnungen zu den geteilten Kreisen sagen (Schlüssel = Kreis)
  var TEILUNG = {
    '15089': 'Laut den Satzungen gehört das Gebiet des früheren Landkreises Bernburg zu den Kammern in Halle, ' +
      'die Gebiete der früheren Landkreise Schönebeck und Aschersleben-Staßfurt gehören zu den Kammern in Magdeburg.',
    '13072': 'Laut den Satzungen gehört das Gebiet des früheren Landkreises Bad Doberan zur Handwerkskammer ' +
      'Ostmecklenburg-Vorpommern, das Gebiet um Güstrow und Teterow zur Handwerkskammer Schwerin.'
  };

  function laenderStellen(el, l) {
    var land = [{ titel: l.foerderbank[0], text: 'Förderbank des Landes: Kredite und Zuschüsse', url: l.foerderbank[1] }];
    if (l.portal) land.push({ titel: l.portal[0], text: 'Gründungsportal des Landes', url: l.portal[1] });
    return gruppe(el, 'Förderung in ' + l.name, null, land);
  }

  /** Eine zuständige Kammer mit Link zur Website und zur Quelle für ihren Bezirk. */
  function zustaendigeKammer(el, art, name, daten, l) {
    var eintrag = l.ihk.concat(l.hwk).filter(function (v) { return v[0] === name; })[0];
    var quelle = daten.quellen[name];
    return el('li', { class: 'zustaendig' }, [
      el('a', { class: 'stelle', href: eintrag[2], target: '_blank', rel: 'noopener noreferrer' }, [
        el('strong', { text: name }), el('span', { text: art + ', Sitz ' + eintrag[1] })
      ]),
      el('a', { class: 'quelle tippziel', href: quelle[0], target: '_blank', rel: 'noopener noreferrer',
        text: quelle[1] ? 'Bezirk laut Satzung oder Verordnung' : 'Bezirk nicht im Wortlaut geprüft, bitte bestätigen' })
    ]);
  }

  function gebiet(el, treffer, daten) {
    var l = finden(treffer.land);
    var alte = treffer.hwk.filter(function (n) { return FUSION.indexOf(n) >= 0; });
    var hwk = S.hwkNamen(treffer.hwk);
    var kammern = treffer.ihk.map(function (n) { return zustaendigeKammer(el, 'Industrie- und Handelskammer', n, daten, l); })
      .concat(hwk.map(function (n) {
        return n === S.FUSION_NEU ? fusionsEintrag(el, alte, l, 'zustaendig') : zustaendigeKammer(el, 'Handwerkskammer', n, daten, l);
      }));
    var geteilt = treffer.ihk.length > 1 || hwk.length > 1;
    var fusion = alte.length > 0;
    return el('div', { class: 'stellen-gruppe' }, [
      el('h3', { text: treffer.kreis }),
      geteilt ? el('p', { class: 'hinweis-geteilt', text: 'Dieses Gebiet ist zwischen Kammerbezirken geteilt. Welche Kammer zuständig ist, hängt von Ihrer Gemeinde ab. Fragen Sie bei einer der genannten nach.' }) : null,
      geteilt && TEILUNG[treffer.code] ? el('p', { class: 'klein', text: TEILUNG[treffer.code] }) : null,
      el('ul', { class: 'stellen kammern' }, kammern),
      fusion ? el('p', { class: 'klein', text: fusionText() }) : null,
      el('p', { class: 'klein', text: 'Fragen Sie auch die Wirtschaftsförderung (' + treffer.kreis + ') nach Gründungsberatung und Stammtischen.' })
    ]);
  }

  /** Blöcke für die Treffer einer Postleitzahl. */
  function zurPlz(el, plz, treffer, daten) {
    var laender = treffer.map(function (t) { return t.land; })
      .filter(function (x, i, alle) { return alle.indexOf(x) === i; });
    return [
      treffer.length > 1 ? el('p', { class: 'hinweis-geteilt', text: 'Die Postleitzahl ' + plz + ' reicht in ' + treffer.length + ' Gebiete. Welche Stellen zuständig sind, hängt von Ihrer genauen Adresse ab. Hier sehen Sie alle.' }) : null
    ].concat(
      treffer.map(function (t) { return gebiet(el, t, daten); }),
      laender.map(function (id) { return laenderStellen(el, finden(id)); }),
      [
        gruppe(el, 'Netzwerke und Wissen bundesweit', null, R.bund.map(stelle)),
        el('p', { class: 'klein', text: 'Externe Websites, Stand ' + R.stand + '. Die IHK ist für Gewerbetreibende zuständig, die Handwerkskammer für Handwerk und handwerksähnliche Gewerbe. Freie Berufe sind in der Regel nicht Mitglied der IHK.' })
      ]).filter(Boolean);
  }

  /** Liefert die Blöcke für ein Land; ohne Auswahl eine leere Liste. */
  function bauen(el, id) {
    var l = finden(id);
    if (!l) return [];
    if (l.stellen) return [gruppe(el, 'Anlaufstellen: ' + l.name, null, l.stellen.map(stelle))];
    var fusion = l.hwk.some(function (v) { return FUSION.indexOf(v[0]) >= 0; });
    var zusammen = fusion && S.fusioniert();
    var hwk = zusammen ? l.hwk.filter(function (v) { return FUSION.indexOf(v[0]) < 0; }) : l.hwk;
    var hwkGruppe = gruppe(el, 'Handwerkskammern (' + (hwk.length + (zusammen ? 1 : 0)) + ')', 'Für Handwerk und handwerksähnliche Gewerbe.', hwk.map(kammer));
    if (zusammen) hwkGruppe.querySelector('ul').appendChild(fusionsEintrag(el, FUSION, l, 'zusammen'));
    return [
      gruppe(el, 'Industrie- und Handelskammern (' + l.ihk.length + ')',
        'Für Gewerbetreibende. Mit Ihrer Postleitzahl sehen Sie nur die zuständige Kammer.',
        l.ihk.map(kammer)),
      hwkGruppe,
      fusion ? el('p', { class: 'klein', text: fusionText() }) : null,
      laenderStellen(el, l),
      gruppe(el, 'Netzwerke und Wissen bundesweit', null, R.bund.map(stelle)),
      el('p', { class: 'klein', text: 'Tipp: Fragen Sie auch die Wirtschaftsförderung Ihrer Stadt oder Ihres Landkreises nach Gründungsberatung und Stammtischen.' }),
      el('p', { class: 'klein', text: 'Externe Websites, Stand ' + R.stand + '. Freie Berufe sind in der Regel nicht Mitglied der IHK.' })
    ].filter(Boolean);
  }

  global.Kompass = { auswahlFuellen: auswahlFuellen, bauen: bauen, zurPlz: zurPlz, finden: finden };
})(window);
