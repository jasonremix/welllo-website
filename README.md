# WELLLO – offizielle Website

Statische Seite ohne Build-Schritt, ohne Cookies und ohne fremde Server. `index.html` im Browser öffnen oder lokal starten:

    python3 -m http.server 8000

## Aufbau

- `index.html`: Startseite. Der Schriftzug SCHWARZWEISSKIND ist aus dem Banner vektorisiert.
- `assets/css/site.css`, `assets/js/site.js`: Gestaltung und Animationen
- `assets/video/`: `teaser.mp4` (EP-Teaser im Start), `fluegel.mp4` (Ausschnitt daraus), sonst Ausschnitte der Lyric Videos
- `assets/img/`: Banner-Hälften (`hero-*`), Cover, Vorschaubilder
- `impressum.html`, `datenschutz.html`: Texte mit gelb markierten Lücken

## Vor dem Onlinegang

1. Gelb markierte Angaben in `impressum.html` und `datenschutz.html` ausfüllen.
2. Bei einer eigenen Domain in `index.html` die Adresse `welllo.netlify.app` ersetzen (`og:image`, `og:url`, `canonical`).

Online: https://welllo.netlify.app (Netlify-Projekt `welllo`)

## Ändern

- **Release-Datum:** `data-count` im Abschnitt `#ep`. Nach dem Datum steht dort von selbst „Jetzt überall“.
- **Neue Single:** in `#musik` einen `cover`-Block oder eine Zeile in der Liste kopieren.

Schriften: Archivo und Libre Caslon Condensed (SIL Open Font License). Icons: Simple Icons. Marken gehören den jeweiligen Anbietern.
