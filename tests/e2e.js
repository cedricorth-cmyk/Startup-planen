/*
 * Durchlauf im Browser. Voraussetzung: Playwright mit Chromium ist installiert.
 * Screenshots und PDF: SHOTS=/pfad npm run e2e
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const WURZEL = path.join(__dirname, '..');
const SHOTS = process.env.SHOTS || fs.mkdtempSync(path.join(os.tmpdir(), 'planer-'));
const TYPEN = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json'
};

function server() {
  return new Promise((fertig) => {
    const s = http.createServer((anfrage, antwort) => {
      let p = decodeURIComponent(new URL(anfrage.url, 'http://x').pathname);
      if (p === '/') p = '/index.html';
      const datei = path.join(WURZEL, path.normalize(p));
      if (!datei.startsWith(WURZEL) || !fs.existsSync(datei)) { antwort.writeHead(404); return antwort.end(); }
      antwort.writeHead(200, { 'content-type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
      fs.createReadStream(datei).pipe(antwort);
    });
    s.listen(0, '127.0.0.1', () => fertig(s));
  });
}

const schritt = (name) => console.log('ok -', name);

(async () => {
  const s = await server();
  const url = `http://127.0.0.1:${s.address().port}/`;
  const browser = await chromium.launch();
  const kontext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'de-DE' });
  await kontext.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url.slice(0, -1) });
  const seite = await kontext.newPage();
  // Fester Tag, damit die Prüfungen auch später dasselbe sehen. Andere Tage prüft der Block am Ende.
  await seite.clock.setFixedTime(new Date('2026-12-22T12:00:00'));

  const fehler = [];
  const fremd = [];
  seite.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fehler.push(m.text()); });
  seite.on('pageerror', (e) => fehler.push(e.message));
  seite.on('request', (r) => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) fremd.push(r.url()); });

  const bild = (name) => seite.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true });
  const weiter = () => seite.click('#weiter');
  // Die Ansicht wechselt erst mit dem „hashchange“-Ereignis, also warten statt sofort lesen.
  const aufSchritt = (n) => seite.locator('#fortschritt-text', { hasText: `Schritt ${n} von 5` }).waitFor({ timeout: 5000 });

  await seite.goto(url);
  await seite.locator('#start-titel').waitFor();
  // Titelbild und Icons laden wirklich.
  await seite.waitForFunction(() => document.getElementById('held').naturalWidth > 0);
  const dateien = await seite.$$eval('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]', (l) => l.map((e) => e.href));
  dateien.push(url + 'bild/teilen.jpg', url + 'bild/icon-192.png', url + 'bild/icon-512.png');
  for (const d of dateien) assert.equal((await seite.request.get(d)).status(), 200, d);
  await seite.screenshot({ path: path.join(SHOTS, '00-startseite.png') });

  // Startseite: Anlaufstellen nach Bundesland, ohne Netzwerkabruf.
  assert.equal(await seite.locator('#kompass .stelle').count(), 0);
  await seite.selectOption('#bundesland', 'nw');
  assert.ok(await seite.locator('#kompass .stelle[href="https://www.ihk.de/koeln"]').isVisible());
  assert.ok(await seite.locator('#kompass .stelle[href="https://www.hwk-koeln.de/"]').isVisible());
  await seite.selectOption('#bundesland', 'at');
  assert.equal(await seite.locator('#kompass .stelle').count(), 1);
  await seite.selectOption('#bundesland', 'nw');
  await seite.reload();
  assert.equal(await seite.inputValue('#bundesland'), 'nw');
  await seite.getByRole('button', { name: 'Anlaufstellen finden' }).click();
  assert.equal(await seite.evaluate(() => document.activeElement.id), 'h-kompass');
  await seite.screenshot({ path: path.join(SHOTS, '00-kompass.png') });
  await seite.screenshot({ path: path.join(SHOTS, '00-startseite-ganz.png'), fullPage: true });
  schritt('Startseite mit Anlaufstellen nach Bundesland');

  // Postleitzahl: Daten werden erst jetzt geladen, die Zuordnung ersetzt die Länderliste.
  const geladen = [];
  seite.on('request', (r) => geladen.push(r.url().replace(url, '')));
  await seite.fill('#plz', '26871');
  await seite.locator('#kompass .zustaendig').first().waitFor();
  assert.equal(await seite.locator('#kompass .zustaendig').count(), 2);
  assert.match(await seite.locator('#kompass .anlaufstellen').textContent(), /Landkreis Emsland.*IHK für Ostfriesland und Papenburg/s);
  assert.equal(await seite.inputValue('#bundesland'), 'ni');
  assert.ok(geladen.includes('js/plzdaten.js'));
  await seite.locator('#kompass').screenshot({ path: path.join(SHOTS, '00-plz.png') });
  await seite.reload();
  await seite.locator('#kompass .zustaendig').first().waitFor();
  assert.equal(await seite.inputValue('#plz'), '26871');
  await seite.fill('#plz', '00000');
  assert.match(await seite.locator('#plz-stand').textContent(), /kennen wir nicht/);
  await seite.selectOption('#bundesland', 'nw');
  assert.equal(await seite.inputValue('#plz'), '');
  assert.ok(await seite.locator('#kompass .stelle[href="https://www.ihk.de/koeln"]').isVisible());
  schritt('Postleitzahl zeigt die zuständigen Kammern');

  await seite.locator('.buehne .start-knopf').click();
  await aufSchritt(1);
  await weiter();
  assert.equal(await seite.locator('#angebot-fehler').isVisible(), true);
  assert.equal(await seite.locator('#angebot').getAttribute('aria-invalid'), 'true');
  assert.equal(await seite.evaluate(() => document.activeElement.id), 'angebot');
  await bild('01-schritt1-fehlermeldung');
  schritt('Pflichtfelder werden gemeldet und fokussiert');

  await seite.fill('#angebot', 'Website-Erstellung');
  await seite.fill('#problem', 'Anfragen gehen im Alltag unter');
  await seite.fill('#ziel', 'mehr passende Anfragen');
  await bild('02-schritt1-angebot');
  await weiter();

  await aufSchritt(2);
  assert.equal(await seite.locator('#held').isVisible(), false);
  await seite.selectOption('#branche', 'handwerk');
  await seite.selectOption('#groesse', 'mikro');
  await seite.selectOption('#region', 'lokal');
  await seite.fill('#ort', 'Köln');
  await seite.selectOption('#rolle', 'gf');
  assert.match(await seite.locator('#vorschau-text').textContent(), /^Ich helfe kleinen Handwerksbetrieben im Raum Köln/);
  await bild('03-schritt2-zielkunde');
  schritt('Live-Vorschau des Positionierungssatzes');

  await seite.goBack();
  await aufSchritt(1);
  await seite.goForward();
  await aufSchritt(2);
  assert.equal(await seite.inputValue('#ort'), 'Köln');
  schritt('Zurück und Vor im Browser');

  await weiter();
  await seite.fill('#stunden', '99');
  await weiter();
  assert.equal(await seite.locator('#stunden-fehler').isVisible(), true);
  await seite.click('.chip[data-stunden="5"]');
  await seite.check('input[name="modus"][value="neben"]');
  await bild('04-schritt3-zeit');
  await weiter();

  await seite.check('input[value="keine"]');
  await seite.check('input[value="kollegen"]');
  assert.equal(await seite.isChecked('input[value="keine"]'), false);
  await seite.check('input[value="privat"]');
  await seite.selectOption('#anzahl', '15');
  await seite.fill('#name', 'Alex Beispiel');
  await bild('05-schritt4-kontakte');
  await weiter();

  // Schritt 5: der Rechner, hier nebenberuflich.
  await aufSchritt(5);
  assert.equal(await seite.locator('#gehalt').isVisible(), true);
  assert.match(await seite.locator('#netto-label').textContent(), /aus der Selbstständigkeit/);
  await weiter();
  for (const id of ['netto', 'gehalt', 'kosten', 'abrechenbar', 'kundenstunden', 'taetigkeit', 'kinder']) {
    assert.equal(await seite.locator(`#${id}-fehler`).isVisible(), true, id);
  }
  assert.equal(await seite.evaluate(() => document.activeElement.id), 'netto');
  await seite.fill('#netto', '500');
  await seite.fill('#gehalt', '45.000');
  await seite.fill('#kosten', '150');
  await seite.fill('#abrechenbar', '8');
  await seite.fill('#kundenstunden', '40');
  await seite.selectOption('#taetigkeit', 'frei');
  assert.equal(await seite.locator('#hebesatz').isVisible(), false);
  await seite.selectOption('#taetigkeit', 'gewerbe');
  assert.equal(await seite.locator('#hebesatz').isVisible(), true);
  await seite.selectOption('#kinder', 'nein');
  assert.equal(await seite.locator('.fehler:visible').count(), 0, 'Meldungen verschwinden beim Ausfüllen');
  await bild('05b-schritt5-zahlen');
  await weiter();

  await seite.waitForSelector('#ergebnis-titel');
  const zahlen = seite.locator('section[aria-labelledby="h-zahlen"]');
  const erwartet = await seite.evaluate(() => window.Rechner.berechnen(JSON.parse(localStorage.getItem('erste10kunden.v1')).angaben));
  const zahlenText = await zahlen.textContent();
  for (const teil of ['Schätzung, keine Steuerberatung', `${erwartet.stundensatz} €`, 'Ab wann trägt sich der Vollerwerb?', 'noch nicht beschlossen', 'NOCH NICHT BESCHLOSSEN']) {
    assert.ok(zahlenText.includes(teil), teil);
  }
  assert.ok((await seite.locator('section[aria-labelledby="h-plan"]').textContent()).includes(`mindestens ${erwartet.stundensatz} €`));
  await zahlen.screenshot({ path: path.join(SHOTS, '10b-zahlen.png') });
  await zahlen.locator('summary').click();
  assert.equal(await zahlen.locator('details a').count() >= 20, true);
  await zahlen.locator('details').screenshot({ path: path.join(SHOTS, '10c-quellen.png') });
  await zahlen.locator('summary').click();
  schritt('Rechner: Pflichtfelder, Ergebnis, Quellen und Übernahme in den Plan');
  assert.equal(await seite.locator('.woche').count(), 4);
  assert.equal(await seite.locator('.nachricht').count(), 3);
  assert.match(await seite.inputValue('#text-positionierung'), /das Ziel „mehr passende Anfragen“ zu erreichen/);
  assert.equal(await seite.locator('a[href="https://outreach.orthxbizai.com"]').count(), 1);
  await bild('06-ergebnis-komplett');
  await seite.screenshot({ path: path.join(SHOTS, '07-ergebnis-oben.png') });
  for (const [i, karte] of ['h-orte', 'h-nachrichten', 'h-recht', 'h-plan'].entries()) {
    await seite.locator(`section[aria-labelledby="${karte}"]`).screenshot({ path: path.join(SHOTS, `${String(8 + i).padStart(2, "0")}-${karte.slice(2)}.png`) });
  }
  await seite.locator('.teaser').screenshot({ path: path.join(SHOTS, '11b-hinweis-outreach.png') });
  schritt('Ergebnisseite ist vollständig');

  const foerderung = seite.locator('section[aria-labelledby="h-foerderung"]');
  assert.match(await foerderung.textContent(), /Nur, wenn Sie Arbeitslosengeld beziehen.*50 % der Kosten, höchstens 1\.750 €/s);
  await seite.fill('#plz-ergebnis', '21335');
  await seite.locator('#ergebnis .zustaendig').first().waitFor();
  assert.match(await foerderung.locator('.foerder-betrag').textContent(), /bei Ihrer Postleitzahl: 80 %.*2\.800 €/);
  await foerderung.screenshot({ path: path.join(SHOTS, '10d-foerderung.png') });
  schritt('Förderung richtet sich nach der Postleitzahl');

  await seite.fill('#kalender-start', '2027-01-04');
  const [download] = await Promise.all([seite.waitForEvent('download'), seite.getByRole('button', { name: 'In meinen Kalender' }).click()]);
  assert.equal(download.suggestedFilename(), 'erste-10-kunden-plan.ics');
  const ics = fs.readFileSync(await download.path(), 'utf8');
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 4);
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270104'));
  await seite.evaluate(() => Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }));
  await seite.getByRole('button', { name: 'Planer weiterempfehlen' }).click();
  assert.equal(await seite.evaluate(() => navigator.clipboard.readText()), url);
  schritt('Kalenderdatei und Weiterempfehlen ohne Eingaben');

  // Kein abgeschnittener Text in den Entwürfen.
  const abgeschnitten = await seite.$$eval('textarea.entwurf', (f) => f.filter((t) => t.scrollHeight > t.clientHeight + 2).map((t) => t.id));
  assert.deepEqual(abgeschnitten, []);

  await seite.locator('#text-anfrage-200 ~ button').click();
  const anfrage = await seite.evaluate(() => navigator.clipboard.readText());
  assert.equal(anfrage, await seite.inputValue('#text-anfrage-200'));
  assert.ok(anfrage.replace('[Name]', 'N'.repeat(20)).length <= 200, anfrage);
  await seite.check('input[name="limit"][value="300"]');
  assert.ok((await seite.inputValue('#text-anfrage-300')).length > anfrage.length);
  await seite.fill('#text-anfrage-300', 'x'.repeat(301));
  assert.match(await seite.locator('.zaehler').textContent(), /301 von 300 Zeichen.*zu lang/);
  await seite.fill('#text-anfrage-300', 'Meine eigene Fassung');
  await seite.getByRole('button', { name: 'Alles kopieren' }).click();
  const alles = await seite.evaluate(() => navigator.clipboard.readText());
  for (const teil of ['Positionierung', 'Meine eigene Fassung', 'Nachfassen', 'keine Steuerberatung', 'Stundensatz: mindestens', '30-Tage-Plan', 'Woche 4']) {
    assert.ok(alles.includes(teil), teil);
  }
  schritt('Kopieren, Zeichenzähler und eigene Fassungen');

  await seite.locator('.aufgaben input').first().check();
  await seite.check('input[name="anredeBekannte"][value="sie"]');
  assert.match(await seite.inputValue('#text-bekannte-sie'), /^Guten Tag/);
  await seite.goto(url);
  await seite.waitForSelector('#ergebnis-titel');
  assert.equal(await seite.locator('.aufgaben input').first().isChecked(), true);
  assert.equal(await seite.inputValue('#text-anfrage-300'), 'Meine eigene Fassung');
  assert.equal(await seite.locator('.veraltet:visible').count(), 0);
  schritt('Häkchen, Texte und Anrede bleiben nach dem Neuladen erhalten');

  await seite.getByRole('link', { name: 'Angaben ändern' }).click();
  await seite.fill('#ziel', 'weniger Leerlauf');
  await weiter(); await weiter(); await weiter(); await weiter(); await weiter();
  await seite.waitForSelector('#ergebnis-titel');
  assert.equal(await seite.inputValue('#text-anfrage-300'), 'Meine eigene Fassung');
  assert.equal(await seite.locator('.veraltet:visible').count(), 1);
  await seite.getByRole('button', { name: 'Neue Vorlage übernehmen' }).click();
  assert.match(await seite.inputValue('#text-anfrage-300'), /weniger Leerlauf/);
  schritt('Geänderte Angaben: eigene Fassung bleibt, neue Vorlage auf Wunsch');

  await seite.emulateMedia({ media: 'print' });
  assert.equal(await seite.locator('#text-positionierung').isVisible(), false);
  assert.equal(await seite.locator('.druck-text').first().isVisible(), true);
  await seite.pdf({ path: path.join(SHOTS, 'plan.pdf'), format: 'A4', preferCSSPageSize: true });
  await seite.emulateMedia({ media: 'screen' });
  assert.ok(fs.statSync(path.join(SHOTS, 'plan.pdf')).size > 20000);
  schritt('PDF wird erzeugt');

  // Schmalstes übliches Display, ungewöhnlich lange und böswillige Eingaben.
  await seite.setViewportSize({ width: 320, height: 700 });
  await seite.getByRole('link', { name: 'Angaben ändern' }).click();
  await seite.fill('#angebot', '<img src=x onerror=alert(1)>');
  await seite.fill('#problem', 'x'.repeat(120));
  await weiter(); await weiter(); await weiter(); await weiter();
  await aufSchritt(5);
  assert.equal(await seite.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'Schritt 5 scrollt seitlich');
  await seite.fill('#netto', '50000');
  await seite.fill('#gehalt', '2000000');
  await weiter();
  await seite.waitForSelector('#ergebnis-titel');
  assert.equal(await seite.locator('#ergebnis img').count(), 0);
  assert.equal(await seite.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'horizontales Scrollen');
  schritt('320 px ohne seitliches Scrollen, HTML in Eingaben bleibt Text');

  // Den Rechner überspringen: Plan ohne Preisangaben, Rechnung später möglich.
  await seite.goto(url + '#schritt-5');
  await aufSchritt(5);
  await seite.click('#ohne-rechnung');
  await seite.waitForSelector('#ergebnis-titel');
  assert.ok((await zahlen.textContent()).includes('noch keinen Stundensatz'));
  assert.ok(!(await seite.locator('section[aria-labelledby="h-plan"]').textContent()).includes('€'));
  await seite.getByRole('link', { name: 'Stundensatz berechnen' }).click();
  await aufSchritt(5);
  await weiter();
  await seite.waitForSelector('#ergebnis-titel');
  assert.ok((await zahlen.textContent()).includes('Nötiger Stundensatz'));
  schritt('Rechner ist freiwillig und lässt sich nachholen');

  // Hauptberuflich mit Gewerbe.
  await seite.goto(url + '#schritt-3');
  await aufSchritt(3);
  await seite.check('input[name="modus"][value="haupt"]');
  await weiter(); await weiter();
  await aufSchritt(5);
  assert.equal(await seite.locator('#gehalt').isVisible(), false);
  await seite.fill('#netto', '2.500');
  await weiter();
  await seite.waitForSelector('#ergebnis-titel');
  const haupt = await zahlen.textContent();
  assert.ok(haupt.includes('Krankenversicherung') && haupt.includes('Gewerbesteuer'));
  await seite.setViewportSize({ width: 390, height: 844 });
  await zahlen.screenshot({ path: path.join(SHOTS, '10d-zahlen-hauptberuf.png') });
  schritt('Hauptberuf zeigt Beiträge und Gewerbesteuer');

  await seite.goto(url + '#schritt-1');
  seite.once('dialog', (d) => d.dismiss());
  await seite.click('#loeschen');
  assert.notEqual(await seite.inputValue('#angebot'), '');
  seite.once('dialog', (d) => d.accept());
  await seite.click('#loeschen');
  assert.equal(await seite.inputValue('#angebot'), '');
  assert.equal(await seite.evaluate(() => localStorage.length), 0);
  await seite.goto(url + '#ergebnis');
  await aufSchritt(1);
  schritt('„Alles löschen“ entfernt alles');

  // Nur mit der Tastatur: Sprunglink, Felder, Enter.
  await seite.goto(url + '#schritt-1');
  await seite.reload();
  await seite.keyboard.press('Tab');
  assert.equal(await seite.evaluate(() => document.activeElement.className), 'skip');
  await seite.keyboard.press('Enter');
  await seite.focus('#angebot');
  await seite.keyboard.type('Beratung');
  await seite.keyboard.press('Tab');
  await seite.keyboard.type('Zu wenig Zeit');
  await seite.keyboard.press('Tab');
  await seite.keyboard.type('mehr Ruhe');
  await seite.keyboard.press('Enter');
  await aufSchritt(2);
  assert.equal(await seite.evaluate(() => document.activeElement.textContent), 'Ihre Zielkunden');
  schritt('Bedienung mit der Tastatur');

  // Eingabetaste auf dem Handy: erst zum nächsten offenen Feld, ohne Fehlermeldungen.
  await seite.evaluate(() => localStorage.clear());
  await seite.goto(url + '#schritt-1');
  await seite.reload();
  await aufSchritt(1);
  await seite.fill('#angebot', 'Beratung');
  await seite.press('#angebot', 'Enter');
  assert.equal(await seite.evaluate(() => document.activeElement.id), 'problem');
  assert.equal(await seite.locator('.fehler:visible').count(), 0);
  schritt('Eingabetaste springt zum nächsten Feld');

  // Drehen des Geräts: Textentwürfe bleiben vollständig sichtbar. Sprungknöpfe lassen die Ansicht stehen.
  await seite.evaluate(() => localStorage.setItem('erste10kunden.v1', JSON.stringify({ angaben: {
    angebot: 'Website-Erstellung', problem: 'Anfragen gehen unter', ziel: 'mehr Anfragen', branche: 'handwerk', groesse: 'mikro',
    region: 'lokal', ort: 'Köln', rolle: 'gf', stunden: '5', modus: 'neben', kontakte: ['privat'], anzahl: '5' } })));
  await seite.setViewportSize({ width: 740, height: 360 });
  await seite.goto(url + 'impressum.html');
  await seite.goto(url + '#ergebnis');
  await seite.locator('textarea.entwurf').first().waitFor();
  await seite.setViewportSize({ width: 320, height: 640 });
  await seite.waitForFunction(() => [...document.querySelectorAll('textarea.entwurf')].every((t) => t.scrollHeight <= t.clientHeight + 2));
  await seite.getByRole('button', { name: '30-Tage-Plan', exact: true }).click();
  assert.equal(await seite.evaluate(() => document.activeElement.id), 'h-plan');
  assert.equal(await seite.evaluate(() => location.hash), '#ergebnis');
  assert.ok(await seite.evaluate(() => Math.abs(document.getElementById('h-plan').parentNode.getBoundingClientRect().top) < 60));
  await seite.setViewportSize({ width: 390, height: 844 });
  schritt('Drehen und Sprungknöpfe');

  // Kaputter Speicher darf die Seite nicht lahmlegen.
  await seite.evaluate(() => localStorage.setItem('erste10kunden.v1', '{"angaben":{"angebot":42,"kontakte":"x"},"bearbeitet":null'));
  await seite.goto(url + '#schritt-1');
  await seite.reload();
  await aufSchritt(1);
  schritt('Beschädigter Speicher wird ignoriert');

  for (const rechtsseite of ['impressum.html', 'datenschutz.html']) {
    await seite.goto(url + rechtsseite);
    // Keine Platzhalter mehr, Anbieter genannt.
    assert.equal(await seite.locator('mark, .entwurf-banner').count(), 0, rechtsseite);
    assert.match(await seite.locator('main').textContent(), /Cedric Orth[\s\S]*Wiesingerweg 4/);
  }
  await seite.screenshot({ path: path.join(SHOTS, '12-datenschutz.png') });

  await seite.setViewportSize({ width: 1280, height: 900 });
  await seite.goto(url + '#schritt-1');
  await seite.screenshot({ path: path.join(SHOTS, '13-desktop.png') });

  // Dieselben Angaben an späteren Tagen: die App schaltet selbst um.
  const angaben = { angaben: {
    angebot: 'Website-Erstellung', problem: 'Anfragen gehen unter', ziel: 'mehr Anfragen', branche: 'handwerk', groesse: 'mikro',
    region: 'lokal', ort: 'Göttingen', rolle: 'gf', stunden: '5', modus: 'neben', kontakte: ['privat'], anzahl: '5',
    plz: '37073', bundesland: 'ni', netto: '1000', gehalt: '2500', nettoVoll: '2500', kosten: '200', abrechenbar: '8', kundenstunden: '20',
    urlaub: '25', krank: '10', taetigkeit: 'gewerbe', hebesatz: '400', zusatz: '2,9', vorsorge: '0', kirche: 'keine', kinder: 'ja' } };
  for (const [tag, pruefung] of [['2027-02-02', 'frisch'], ['2029-01-02', 'alt']]) {
    const spaeter = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'de-DE' });
    const p = await spaeter.newPage();
    p.on('pageerror', (e) => fehler.push(e.message));
    await p.clock.setFixedTime(new Date(tag + 'T12:00:00'));
    await p.goto(url);
    await p.evaluate((a) => localStorage.setItem('erste10kunden.v1', JSON.stringify(a)), angaben);
    await p.goto(url + '#start');
    await p.reload();
    await p.locator('#kompass .zustaendig').first().waitFor();
    const kompass = p.locator('#kompass .anlaufstellen');
    assert.match(await kompass.textContent(), /Seit dem 1\. Januar 2027/);
    assert.match(await kompass.textContent(), /Handwerkskammer Braunschweig-Hildesheim-Lüneburg-Stade/);
    assert.equal(await kompass.locator('a[href="https://www.hwk-hildesheim.de/"]').count() >= 1, true);
    assert.equal(await kompass.locator('strong', { hasText: /^Handwerkskammer Hildesheim-Südniedersachsen$/ }).count(), 0);
    if (pruefung === 'frisch') await p.locator('#kompass').screenshot({ path: path.join(SHOTS, '14-kammer-2027.png') });
    await p.fill('#plz', '00000');
    assert.match(await kompass.textContent(), /Handwerkskammern \(5\)/);
    await p.fill('#plz', '37073');
    await p.locator('#kompass .zustaendig').first().waitFor();

    await p.goto(url + '#ergebnis');
    await p.locator('#ergebnis-titel').waitFor();
    const zahlen = await p.locator('section[aria-labelledby="h-zahlen"] .stand-warnung').textContent();
    const seitenText = await p.locator('#ergebnis').textContent();
    if (pruefung === 'frisch') {
      assert.match(zahlen, /inzwischen anders beschlossen/);
      assert.match(seitenText, /Richtlinie seit dem 1\. Januar 2027/);
      assert.match(seitenText, /50 % der Kosten/);
      await p.locator('section[aria-labelledby="h-zahlen"]').screenshot({ path: path.join(SHOTS, '14b-zahlen-2027.png') });
    } else {
      assert.match(zahlen, /nur als grobe Orientierung/);
      assert.match(seitenText, /Ob es eine Nachfolge gibt/);
      assert.doesNotMatch(seitenText, /% der Kosten/);
      assert.match(seitenText, /Diese Angaben sind vom 22\.12\.2026/);
    }
    await spaeter.close();
  }
  schritt('Spätere Tage: neue Kammer, Prüfhinweise, abgelaufene Förderung');

  assert.deepEqual(fehler, [], 'Konsolenfehler');
  assert.deepEqual(fremd, [], 'Anfragen an fremde Server');
  schritt('Keine Konsolenfehler, keine Anfragen an fremde Server');
  console.log('Screenshots und PDF:', SHOTS);

  await browser.close();
  s.close();
})().catch((e) => { console.error(e); process.exit(1); });
