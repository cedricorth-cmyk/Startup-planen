# Erste-10-Kunden-Planer

Kostenlose Web-App für Menschen, die sich mit einer Dienstleistung selbstständig
machen. Reine statische Seite ohne Backend, Anmeldung oder Tracking. Eingaben
bleiben im `localStorage` des Browsers.

Stand: Phase 1 (Planer). Phase 2 (Stundensatz- und Nebenerwerbs-Rechner) folgt.

## Lokal starten

    npm start          # http://localhost:8000

Ein Build ist nicht nötig.

## Tests

    npm test           # Textvorlagen und 30-Tage-Plan, ohne Abhängigkeiten
    npm run e2e        # Durchlauf im Browser, braucht Playwright mit Chromium

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/texte.js` | Branchen, Größen, Textvorlagen, Fundorte |
| `js/plan.js` | 30-Tage-Plan nach verfügbarer Zeit |
| `js/app.js` | Oberfläche und Speicherung |
| `impressum.html`, `datenschutz.html` | **Entwürfe mit Platzhaltern** |

## Vor der Veröffentlichung (noch nicht veröffentlicht)

1. Impressum und Datenschutzerklärung ausfüllen und rechtlich prüfen.
2. Die Hinweise unter „Bevor Sie senden“ rechtlich prüfen lassen (`js/app.js`).
3. Angaben zu LinkedIn prüfen: 200 Zeichen und 3 persönliche Notizen pro Monat
   (Hilfeseite, abgerufen am 22.12.2026), Nutzungsbedingungen Abschnitt 8.2
   (Fassung vom 3.11.2025).
4. Erst dann GitHub Pages aktivieren (Settings → Pages → Branch wählen, Ordner `/`).

## Quellen der Hinweise

- § 7 UWG: <https://www.gesetze-im-internet.de/uwg_2004/__7.html>
  (am 22.12.2026 nicht erreichbar; Wortlaut geprüft über <https://dejure.org/gesetze/UWG/7.html>)
- LinkedIn-Nutzungsbedingungen: <https://www.linkedin.com/legal/user-agreement>
- LinkedIn-Hilfe zu Einladungen: <https://www.linkedin.com/help/linkedin/answer/a563153>
