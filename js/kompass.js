/* Anlaufstellen je Bundesland. Die Auswahl bleibt im Browser, es wird nichts abgefragt. */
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

  /** Liefert die Blöcke für ein Land; ohne Auswahl eine leere Liste. */
  function bauen(el, id) {
    var l = finden(id);
    if (!l) return [];
    if (l.stellen) return [gruppe(el, 'Anlaufstellen: ' + l.name, null, l.stellen.map(stelle))];
    var land = [{ titel: l.foerderbank[0], text: 'Förderbank des Landes: Kredite und Zuschüsse', url: l.foerderbank[1] }];
    if (l.portal) land.push({ titel: l.portal[0], text: 'Gründungsportal des Landes', url: l.portal[1] });
    return [
      gruppe(el, 'Industrie- und Handelskammern (' + l.ihk.length + ')',
        'Für Gewerbetreibende. Welche Kammer für Ihre Adresse zuständig ist, sehen Sie auf ihrer Website oder über ihk.de.',
        l.ihk.map(kammer)),
      gruppe(el, 'Handwerkskammern (' + l.hwk.length + ')', 'Für Handwerk und handwerksähnliche Gewerbe.', l.hwk.map(kammer)),
      gruppe(el, 'Förderung in ' + l.name, null, land),
      gruppe(el, 'Netzwerke und Wissen bundesweit', null, R.bund.map(stelle)),
      el('p', { class: 'klein', text: 'Tipp: Fragen Sie auch die Wirtschaftsförderung Ihrer Stadt oder Ihres Landkreises nach Gründungsberatung und Stammtischen.' }),
      el('p', { class: 'klein', text: 'Externe Websites, Stand ' + R.stand + '. Freie Berufe sind in der Regel nicht Mitglied der IHK.' })
    ];
  }

  global.Kompass = { auswahlFuellen: auswahlFuellen, bauen: bauen, finden: finden };
})(window);
