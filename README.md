# Lern-Apps

Eine Sammlung kleiner Lern-Apps als **Progressive Web App**: eine Startseite mit Kacheln, offline nutzbar, auf dem Home-Bildschirm installierbar (auch iOS).

**Live:** <https://jonasmatthias.github.io/lern-apps/>

> **Mit Claude erstellt:** Diese Lern-Apps wurden zusammen mit [Claude](https://claude.ai) von Anthropic entwickelt.
> Code, Texte und Aufgaben stammen von Claude; Idee, Auswahl der Inhalte, Anforderungen und Prüfung von jonasmatthias.

## Apps

| App | Inhalt |
|---|---|
| 🕐 Uhrenwerkstatt | Analoge Uhrzeit lesen und stellen, mit Gedächtnisspiel und Sternen |
| 🔬 NTW-Lernheft Klasse 5 | Laborregeln, Gefahrenpiktogramme, Lebewesen, Tiere, Wolf und Hund, Skelett, Gebiss |
| 🦴 Geschichte-Lernheft Klasse 5 | Frühzeit des Menschen: Zeitleiste, Quellen, Menschenarten, Altsteinzeit, Jungsteinzeit, Werkzeuge, Ötzi |
| 🐾 NTW-Klassenarbeit 2, Klasse 5 | Gebiss und Wirbelsäule des Hundes, Hundekauf und Haltung, System der Tiere, Bestimmungsschlüssel, Wirbeltierklassen, Beobachtungsprotokoll, Tabellen und Diagramme (mit Diagramm-Werkstatt zum Selbstzeichnen) |
| 🧭 Erdkunde-Arbeit | Orientierung, Koordinaten und Bundesländer, Karten lesen, Maßstab, Atlas; mit interaktiven Karten (die Karten brauchen Internet), Bildern und einem Test-Modus mit zufälligen Fragen |

## Installieren

- **iPhone/iPad (Safari):** Teilen → „Zum Home-Bildschirm“.
- **Android/Chrome, Desktop:** „App installieren“ im Browsermenü.

Nach dem ersten Laden funktioniert alles offline. Ist eine Verbindung da, sucht die App im Hintergrund nach Updates und zeigt „Neue Version verfügbar“.

## Neue App hinzufügen

1. Ordner `site/apps/<id>/` mit `index.html` (eine einzelne, selbstständige Datei plus Bilder) und `credits.json` anlegen.
2. Eintrag in `site/apps.json` ergänzen.
3. Speicherschlüssel (`localStorage`) mit eigenem Präfix verwenden, weil alle Apps denselben Ursprung teilen.
4. Pushen. Der GitHub-Actions-Workflow baut und veröffentlicht.

Schriften liegen in `site/shared/fonts/` und werden mit `<link rel="stylesheet" href="../../shared/fonts.css">` eingebunden. **Keine externen Anfragen** (CDN, Google Fonts), sonst funktioniert die App offline nicht.

**Ausnahme Karten:** Die Erdkunde-App nutzt die externe Kartenbibliothek MapLibre GL JS aus `site/shared/maplibre/` (lokal im Repo) und lädt Kartenkacheln von versatiles.org (Welt) und basemap.de (Deutschland). Nur die Karten brauchen dafür Internet. Die übrige App funktioniert offline. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

## Wie Offline und Updates funktionieren

`scripts/build.mjs` kopiert `site/` nach `dist/`, bildet einen Hash über alle Dateien und schreibt ihn samt Dateiliste in `sw.js`. Der Service Worker legt alle Dateien beim Installieren in einen versionierten Cache. Ändert sich etwas, ändert sich der Hash, und der Browser installiert die neue Version im Hintergrund. Die Startseite fragt dann, ob neu geladen werden soll.

Lokal testen: `node scripts/build.mjs && npx serve dist` (Service Worker laufen nur über `localhost` oder HTTPS).

## Veröffentlichen

1. Repo `lern-apps` auf GitHub anlegen (öffentlich), diese Dateien pushen.
2. **Settings → Pages → Source: GitHub Actions** wählen.
3. Jeder Push auf `main` veröffentlicht automatisch.

## Entstehung

Die Sammlung ist im Dialog mit Claude (Anthropic) entstanden: Claude hat den Code, die Texte, die Quizfragen, die selbst gezeichneten Grafiken, die Icons und die Offline-/Update-Logik geschrieben. jonasmatthias hat Ziele und Inhalte festgelegt, Quellen ausgewählt und die Ergebnisse geprüft. Inhalte von Claude können Fehler enthalten und sollten vor dem Einsatz im Unterricht gegengelesen werden. Fehler bitte als Issue melden.

## Lizenz

Code: [MIT](LICENSE). Eigene Inhalte: [CC BY 4.0](LICENSE-CONTENT.md). Materialien Dritter: siehe [CREDITS.md](CREDITS.md).
