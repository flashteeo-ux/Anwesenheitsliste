# Anwesenheit

Online unter https://anwesenheit-live.flashteeo.workers.dev/

## Einstieg

1. Wähle «Lehrperson» und «Konto erstellen». Gib deine E-Mail und zweimal dein Passwort ein (mindestens 8 Zeichen). Nach erfolgreicher Registrierung öffnet sich direkt die Klassenübersicht.
2. Unter «+ Neue Klasse» gibst du einen Klassennamen ein. Die Namen kannst du sofort oder später einfügen, einen pro Zeile. Mit «Bearbeiten» kannst du sie ändern und neu anordnen.
3. Wähle «Kontrolle starten» und gib die Lektion und Startzeit für heute ein (Schweizer Zeit). Verschiedene Klassen können gleichzeitig laufen. Dieselbe laufende Lektion derselben Klasse wird am selben Tag wieder geöffnet. Für eine zweite Kontrolle einen anderen Lektionsnamen verwenden.
4. Öffne auf einem separaten Gerät «Eingangsgerät» und verwende den sechsstelligen Einmalcode innerhalb von fünf Minuten. Wenn bereits eine andere Klasse mit diesem Tablet verbunden ist, übertrage offene Ankünfte und wähle «Gerät trennen». Für parallele Eingänge getrennte Geräte verwenden.
5. Klicke in der Lehreransicht auf einen Namen, um Status, Ankunft, Minuten oder Notiz zu ändern. Beim Beenden kannst du noch offene Personen einzeln prüfen oder alle übrigen als abwesend markieren. Änderungen an der Klasse gelten erst ab dem nächsten Start.

## Konten und Einrichtung

Das bestehende Testkonto behält die bisherigen Daten. Neue Konten starten mit leeren Listen. Der Worker prüft die Anmeldung über Supabase Auth und ordnet Klassen und Kontrollen der jeweiligen Nutzer-ID zu. Die bisherige lehrer-ID in innen.config ist für Altdaten reserviert und darf nicht auf neue Benutzer umgestellt werden. Es ist keine erneute SQL-Installation nötig.

Unter Authentication → Sign In / Providers ist «Confirm email» ausgeschaltet. Bei neuen Konten wird der Besitz der E-Mail-Adresse nicht geprüft. Die Anmeldung erfordert weiterhin das Passwort. Verwende für Tests nur erfundene Schülerdaten.

## Verlauf löschen

Unter «Beendet · 10 Tage» eine Kontrolle öffnen und «Kontrolle löschen» wählen. «Verlauf löschen» entfernt nach Bestätigung alle angezeigten abgeschlossenen Kontrollen des eigenen Kontos einschliesslich Zeiten und Notizen. Klassen und laufende Kontrollen bleiben erhalten. Die Frist beginnt mit dem Abschluss und beträgt 240 Stunden. Offline-Geräte müssen sich für die Aktualisierung erneut verbinden.

## Grenzen
Das Eingangstablet bestätigt keine Identität. Wer einen fremden Namen antippt, meldet diese Person an. Die erste Kopplung braucht Internet. Während einer Unterbrechung den Tab geöffnet lassen. Die lokale Warteschlange braucht verfügbaren Browserspeicher. Offline-Zeiten hängen von der Geräteuhr ab. Nach der Wiederverbindung erfolgt die Übertragung automatisch. Falls die Sitzung inzwischen beendet wurde, entscheidet die Lehrperson über nachgereichte Einträge. Das Tablet zeigt keine Lehrernotizen.
Der Server löscht abgeschlossene Sitzungen nach 10 Tagen per Minutentakt. Offene Sitzungen müssen beendet werden. Klassen und Konten bleiben bestehen. Ein getrenntes Offline-Gerät kann den lokalen Stand erst bei erneuter Verbindung abgleichen. Vor einem echten Schuleinsatz Freigabe und Datenschutz mit der Schule klären.

## Dateien
index.html enthält die Oberfläche. server.js enthält die Serverlogik. worker.mjs kombiniert beides für den bereits veröffentlichten Worker. Die HTML-Datei allein benötigt die API unter /api. Die Lehreransicht nutzt Supabase JS vom CDN. schema.sql dokumentiert die Ersteinrichtung eines leeren Projekts. Der Zugangsschlüssel liegt ausschliesslich auf den Servern und ist nicht im ZIP. Für spätere Aktualisierungen das Cloudflare-Secret SCHLUESSEL erhalten.

## Worker neu bauen

Nach Änderungen an index.html oder server.js im Projektverzeichnis mit Node.js ausführen.

```sh
node live/build.mjs
node --check live/worker.mjs
```

Für eine eigene Installation ein separates Supabase-Projekt verwenden. In server.js die Projekt-URL und den öffentlichen Publishable Key ersetzen. Das SQL-Skript nur für eine neue Datenbank ausführen. Den Wert aus innen.config.geheim ausschliesslich als Worker-Secret SCHLUESSEL setzen und den Worker als ES-Modul veröffentlichen. Die URL für die Weiterleitung in index.html an die eigene Domain anpassen und den Worker neu bauen. Keine Passwörter oder privaten Schlüssel ins Repository schreiben.
