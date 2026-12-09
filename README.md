# Glimmerholm (Android)

Das Pixel-Abenteuer „Glimmerholm“ als Android-App. Die App ist ein WebView um das Spiel
(`app/src/main/assets/`: `index.html`, `core.js`, `gfx.js`, `logic.js`, `ui.js`), läuft komplett
offline (Schriften liegen unter `assets/fonts/`) und speichert den Helden auf dem Handy.

Die App simuliert eine belebte MMO-Welt offline: andere Abenteurer laufen herum, jagen, chatten und kämpfen
mit dir gegen den Sturmtitanen (alle 15 Minuten). Dazu zwei weitere Städte mit Greifenflug, Gilden, Auktionshaus,
drei Speicherplätze und Backup als Datei.

App-Dateien in `assets/`: `app.js`/`app.css` (Handy-Bedienung), `edges.js` (Bodenübergänge), `bots.js` (Mitspieler und Chat),
`towns.js` (Städte, Greif, Gilden, Auktionshaus, Weltboss), `meta.js` (Speicherplätze, Backup, Einführung), `classes.js` (Klassen, Skillbaum, Materialien, Werkbank, Begleiter), `quests.js` (Abgrund, Geschichte, Tagesaufträge, Erfolge, Einstellungen, Sturmwetter), `net.js` (Online über MQTT-WebSocket, gleiche room-Schnittstelle wie im Artifact), `life.js` (Haus, Reittiere, Angeln, Kochen, Events, weitere Weltbosse), `polish.js` (Uhrzeit, Wolken/Mondlicht, Minimap-Marker, Manatrank, Partikel, Gebietsmusik, Duelle, Online-Optionen).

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
