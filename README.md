# Glimmerholm (Android)

Das Pixel-Abenteuer „Glimmerholm“ als Android-App. Die App ist ein WebView um das Spiel
(`app/src/main/assets/`: `index.html`, `core.js`, `gfx.js`, `logic.js`, `ui.js`), läuft komplett
offline (Schriften liegen unter `assets/fonts/`) und speichert den Helden auf dem Handy.

In der App spielst du allein: Mitspieler online, Chat und Rangliste gibt es nur in der Claude-Version.

## APK bekommen
Jeder Push auf `main` baut automatisch eine neue APK (GitHub Actions → „APK bauen“).
Die fertige Datei liegt unter **Releases** (rechts auf der Repo-Seite).

## Installieren
1. `Glimmerholm-1.0.X.apk` aus dem neuesten Release runterladen.
2. Datei öffnen. Android fragt einmal, ob der Browser/Dateimanager „Apps aus unbekannten Quellen“
   installieren darf → erlauben → zurück → Installieren.
3. Bei „Play Protect“-Hinweis: „Trotzdem installieren“.

Updates genauso installieren, der Spielstand bleibt erhalten (alle Versionen sind mit demselben
Schlüssel `app/glimmerholm.keystore` signiert).

## Spiel ändern
Die Dateien in `app/src/main/assets/` bearbeiten und pushen. Handy-Anpassungen (Vollbild, Querformat, große Knöpfe, Kamera-Loch, Zurück-Taste, Vibration) stecken in `app.css` und `app.js`, der Rest ist das Original-Spiel.
