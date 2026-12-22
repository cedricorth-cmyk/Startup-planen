# Erste-10-Kunden-Planer

Kostenlose Web-App für Menschen, die sich mit einer Dienstleistung selbstständig
machen. Reine statische Seite ohne Backend, Anmeldung oder Tracking. Eingaben
bleiben im `localStorage` des Browsers.

Vier Schritte führen zum 30-Tage-Plan. Ein freiwilliger fünfter Schritt berechnet
Stundensatz, Umsatz, Steuern und Abgaben für 2027. **Schätzung, keine Steuerberatung.**

## Lokal starten

    npm start          # http://localhost:8000

Ein Build ist nicht nötig.

## Tests

    npm test           # Vorlagen, Plan, Rechner, Postleitzahlen, Kalender; ohne Abhängigkeiten
    npm run e2e        # Durchlauf im Browser, braucht Playwright mit Chromium

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/texte.js` | Branchen, Größen, Textvorlagen, Fundorte |
| `js/plan.js` | 30-Tage-Plan nach verfügbarer Zeit |
| `js/werte-2027.js` | **Alle Zahlen des Rechners** mit Quelle, Stand und Status |
| `js/rechner.js` | Rechenlogik ohne Oberfläche |
| `js/zahlen.js` | Ergebniskarte des Rechners |
| `js/app.js` | Oberfläche und Speicherung |
| `bild/` | Icon, Titelbild, Symbole und Vorschaubild zum Teilen (selbst gezeichnet) |
| `js/regionen.js` | Kammern, Förderbanken und Netzwerke je Bundesland, mit Quelle und Stand |
| `js/kompass.js` | Anzeige der Anlaufstellen |
| `js/plz.js`, `js/plzdaten.js` | Postleitzahl → Landkreis → zuständige Kammern (erzeugt, siehe unten) |
| `js/foerderung.js` | Förderhinweise mit Quellen, BAFA-Satz je Standort |
| `js/kalender.js` | Kalenderdatei (.ics) aus dem 30-Tage-Plan |
| `tools/` | Zuordnung der Kammerbezirke und Bauskript für `js/plzdaten.js` |
| `impressum.html`, `datenschutz.html` | Anbieterangaben und Datenschutz, rechtlich noch nicht geprüft |

## Vor dem Weitergeben des Links

1. Impressum und Datenschutzerklärung rechtlich prüfen lassen.
2. Die Hinweise unter „Bevor Sie senden“ rechtlich prüfen lassen (`js/app.js`).
3. Angaben zu LinkedIn prüfen: 200 Zeichen und 3 persönliche Notizen pro Monat
   (Hilfeseite, abgerufen am 22.12.2026), Nutzungsbedingungen Abschnitt 8.2
   (Fassung vom 3.11.2025).
4. Zahlen in `js/werte-2027.js` prüfen (siehe unten) und `npm test` ausführen.
5. Online ist der Stand des Branches `gh-pages` (GitHub Pages); ein Push dorthin ist sofort sichtbar.

## Postleitzahlen und Kammerbezirke

`js/plzdaten.js` enthält Daten aus OpenStreetMap, **© OpenStreetMap-Mitwirkende**,
und steht unter der [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Die Postleitzahlen stammen aus
[openpotato/openplzapi.data](https://github.com/openpotato/openplzapi.data)
(`src/de/osm/streets.updated.csv`, Stand 22.11.2025), die Kreise aus dem
Gemeindeverzeichnis von Destatis (Gebietsstand 31.12.2024), ergänzt um Hanau.

Neu bauen:

    python3 -I tools/plzdaten.py PFAD/zu/streets.updated.csv

Die Kammerbezirke stehen mit Quelle je Kammer in `tools/bezirke.py`. Alle sind
am Wortlaut eines Rechtstextes geprüft (Satzung, Wahlordnung, Verordnung oder
Gesetz, abgerufen am 22.12.2026). Gemeinden, die vom Bezirk ihres Kreises
abweichen, stehen dort mit Schlüssel und Name; das Bauskript bricht ab, wenn
beide nicht zusammenpassen.

Hanau ist seit dem 1.1.2026 kreisfrei (GVBl. Hessen 2025 Nr. 16). Das ist in
`tools/plzdaten.py` nachgetragen, weil Gemeinde- und Kreisliste älter sind.

Offen:

- Zum 1.1.2027 schließen sich die Handwerkskammern Braunschweig-Lüneburg-Stade
  und Hildesheim-Südniedersachsen zusammen. Die App schaltet selbst um und verlinkt
  die bisherigen Websites. Gibt es eine gemeinsame, die Links ersetzen.

## Was sich mit dem Datum ändert

Gesteuert in `js/stand.js`, geprüft in `tests/stand.test.js`. Es zählt das Datum des Geräts.

| Ab | Die App |
|---|---|
| 1.1.2027 | zeigt die zusammengeschlossene Handwerkskammer und „Richtlinie seit“ bei der BAFA |
| 1.2.2027 | warnt beim Rechner, dass der Steuertarif inzwischen beschlossen sein kann |
| 1.7.2027 | bittet, die Förderangaben bei der jeweiligen Stelle zu prüfen |
| 1.1.2028 | sagt, dass die Rechnung mit Werten für 2027 nur noch zur Orientierung taugt |
| 1.1.2029 | zeigt keine BAFA-Beträge mehr |

Die Hinweise ersetzen keine Pflege: Sobald der Tarif beschlossen ist, gehören die
neuen Werte in `js/werte-2027.js`. Mit dem Status `gesetz` bei `tarif2027`
verschwinden die Sätze zum offenen Entwurf von selbst.

## Förderhinweise

Die BAFA-Richtlinie nennt die Regionen Leipzig, Lüneburg und Trier nur beim
Namen. Die Kreislisten in `js/foerderung.js` folgen den statistischen Regionen
NUTS 2 (DED5, DE93, DEB2); diese Gleichsetzung ist nicht amtlich bestätigt.

## Zahlen des Rechners (Stand 22.12.2026)

Offen und vor der Veröffentlichung zu prüfen:

- **Einkommensteuertarif 2027 und Arbeitnehmer-Pauschbetrag sind noch nicht
  beschlossen.** Gerechnet wird mit dem Regierungsentwurf (BR-Drucksache 507/26).
  Nach dem Beschluss: Werte vergleichen, Status ändern, Hinweistexte in
  `js/zahlen.js` und die Tests anpassen.
- Kinderlosenzuschlag 0,9 %: beschlossen, aber bis BGBl. 2026 I Nr. 412 nicht
  verkündet. Nach der Verkündung Status auf `gesetz` setzen.
- Einträge mit `ersatz: true` wurden über nicht amtliche Gesetzessammlungen
  gelesen, weil gesetze-im-internet.de nicht erreichbar war.
- Die Kirchensteuersätze stammen aus kirchlicher, nicht aus staatlicher Quelle.

Amtlich belegt über das Bundesgesetzblatt: Rechengrößen der Sozialversicherung
(Nr. 387) und Rentenbeitragssatz (Nr. 375). Das Jahressteuergesetz 2026 (Nr. 408)
ändert keine der verwendeten Zahlen.

Geprüft: Die Tarifformel liefert für den geltenden Tarif 2026 an sechs
Vergleichswerten dieselben Ergebnisse wie bmf-steuerrechner.de. Für 2027 gibt es
dort noch keinen Rechner; diese Beispiele sind von Hand nachgerechnet
(`tests/rechner.test.js`).

Vereinfachungen: Einzelveranlagung, keine Kinderfreibeträge, nur gesetzliche
Krankenversicherung, keine Künstlersozialkasse, keine Rentenpflicht,
Altersvorsorge ohne Steuervorteil. Nebenberuflich: keine zusätzlichen
Sozialbeiträge, solange der Hauptjob die Haupttätigkeit bleibt.

## Quellen der Hinweise

- § 7 UWG: <https://www.gesetze-im-internet.de/uwg_2004/__7.html>
  (am 22.12.2026 nicht erreichbar; Wortlaut geprüft über <https://dejure.org/gesetze/UWG/7.html>)
- LinkedIn-Nutzungsbedingungen: <https://www.linkedin.com/legal/user-agreement>
- LinkedIn-Hilfe zu Einladungen: <https://www.linkedin.com/help/linkedin/answer/a563153>
