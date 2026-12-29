# WELLLO – offizielle Website

Statische Seite ohne Build-Schritt, ohne Cookies und ohne fremde Server. `index.html` im Browser öffnen oder lokal starten:

    python3 -m http.server 8000

## Aufbau

- `index.html`: Startseite. Der Schriftzug SCHWARZWEISSKIND ist aus dem Banner vektorisiert.
- `assets/css/site.css`, `assets/js/site.js`: Gestaltung und Animationen
- `assets/js/story.js`: malt das Story-Bild aus „Welche Seite bist du?“ (`#seite`), mit den Tagen bis zum Datum in `data-count`
- `assets/video/`: `teaser.mp4` (EP-Teaser im Start), `fluegel.mp4` (Ausschnitt daraus), sonst Ausschnitte der Lyric Videos
- `assets/img/`: Banner-Hälften (`hero-*`), Cover, Vorschaubilder
- `presse.html`, `assets/presse/`: Presse-Bereich mit Downloads
- `schwarzweisskind.ics`, `dokumentation.ics`: Kalender-Erinnerungen an EP und Doku
- `impressum.html`, `datenschutz.html`

## Online

Online: https://welllo.de (Domain bei dogado, Netlify-Projekt `welllo`)

## Ändern

- **Release-Datum:** `data-count` im Abschnitt `#ep`. Ab dann schaltet die Seite von selbst um: Alles mit `data-after` bekommt den Text darin und den Link aus `data-after-href`.
- **Pre-Save-Link:** im Knopf „Release im Kalender merken“ (`.ep__btn`) Link und Text tauschen.
- **Neue Single:** in `#musik` einen `cover`-Block oder eine Zeile in der Liste kopieren.

Schriften: Archivo und Libre Caslon Condensed (SIL Open Font License). Icons: Simple Icons. Marken gehören den jeweiligen Anbietern.
