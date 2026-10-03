# Quellen, Urheber und Lizenzen

Der Quellcode steht unter **MIT** ([LICENSE](LICENSE)). Die eigenen Inhalte stehen unter **CC BY 4.0** ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
Materialien Dritter behalten ihre Lizenz. Dieselben Angaben stehen in der App unter „Quellen & Lizenzen“.

## Entstehung

Diese Sammlung wurde mit [Claude](https://claude.ai) (Anthropic) erstellt. Siehe Abschnitt „Entstehung“ in der [README](README.md).

## Bilder

| Material | Urheber | Lizenz | Quelle |
|---|---|---|---|
| Skelett eines Hundes von der Seite (Der Hund, Tafel 3, Fig. 3) | Wilhelm Ellenberger und Hermann Baum; Zeichner Hermann Dittrich | Gemeinfrei | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dog_anatomy_lateral_skeleton_view_(full).jpg), laut Commons aus den University of Wisconsin Digital Collections |
| GHS-Piktogramme GHS01 bis GHS09 | Karl Norling (Paket `@ghs-hazard-pictograms/assets`), Symbole nach dem UN-GHS | MIT (laut Paket) | <https://github.com/karlnorling/ghs-hazard-pictograms> |

Änderungen am Skelett-Bild: Kopf- und Fußzeile abgeschnitten, als JPEG neu komprimiert.
Alle übrigen Grafiken (Uhren, Gebiss, Hinterbein, Icons) sind selbst gezeichnet.

## Schriften (SIL Open Font License 1.1)

Die Schriften liegen lokal im Repo (`site/shared/fonts/`), damit die App offline und ohne Verbindung zu Google funktioniert.
Die Lizenztexte liegen in `site/shared/fonts/LICENSES/`. Bezogen über [Fontsource](https://fontsource.org).

| Schrift | Urheber | Quelle |
|---|---|---|
| Baloo 2 | The Baloo 2 Project Authors (EkType) | <https://github.com/EkType/Baloo2> |
| Orbitron | The Orbitron Project Authors (The League of Moveable Type) | <https://github.com/theleagueof/orbitron> |
| Atkinson Hyperlegible | Braille Institute of America, Inc. | <https://brailleinstitute.org/freefont> |
| Patrick Hand | Patrick Wagesreiter | <https://fonts.google.com/specimen/Patrick+Hand> |

## Bibliotheken

Zur Laufzeit werden **keine** Bibliotheken verwendet. Der Build (`scripts/build.mjs`) benötigt nur Node.js, keine Pakete.
