# Anwesenheitsliste

## Live-Version

[Anwesenheit öffnen](https://anwesenheit-live.flashteeo.workers.dev/) oder die [Anleitung und den Quellcode](./live/) ansehen. Lehrperson und Eingangsgerät verbinden sich über einen sechsstelligen Code. Die Live-Version verwendet Cloudflare Workers und Supabase.

## Offline-Version

Mit diesem digitalen Klassenbuch können Lehrpersonen die Anwesenheit pro Klasse und Lektion erfassen und auswerten. Die gesamte Anwendung steckt in einer HTML-Datei mit eingebettetem CSS und JavaScript. Sie läuft offline im Browser, ohne Installation oder Anmeldung.

## Erste Schritte

1. Öffne [Anwesenheit.html](./Anwesenheit.html) auf GitHub und klicke oben rechts auf das Download-Symbol **Download raw file**.
2. Speichere die Datei an einem festen Ort und öffne sie per Doppelklick im Browser. Beim ersten Start erscheinen zwei Beispielklassen.
3. Wähle **Klassen → Neue Klasse** und gib den Klassennamen ein.
4. Klicke auf **Namensliste einfügen** und füge pro Zeile einen Namen ein. Unter **Lektionen / Einheiten** kannst du die acht vorgegebenen Lektionen umbenennen und weitere hinzufügen.

## Anwesenheit erfassen

Wähle unter **Anwesenheit** die Klasse, das Datum und die Lektion. Zu Beginn sind alle als **Anwesend** markiert. Sind alle da, klicke auf **Alle anwesend**, damit die Lektion in der Auswertung zählt.

Bei Abweichungen wählst du **Verspätet**, **Entschuldigt** oder **Unentschuldigt**. Du kannst pro Person eine Notiz und bei Verspätungen die Minuten eintragen. Die erste Änderung erfasst die gesamte Lektion. Weitere Änderungen speichert die App automatisch.

Mit **Vorherige Lektion übernehmen** kannst du am heutigen Tag den Status aus der letzten erfassten früheren Lektion derselben Klasse übernehmen. Notizen und Verspätungsminuten gehören jeweils zur einzelnen Lektion.

## Auswertung

Unter **Auswertung** siehst du für jede Person, wie oft sie welchen Status hatte. Wähle eine Woche, einen Monat, ein Semester oder den gesamten Zeitraum. Die Übersicht kannst du ausdrucken oder als CSV-Datei mit Semikolon als Trennzeichen exportieren.

## Daten sichern und übertragen

Die App speichert deine Einträge lokal im Browser (`localStorage`). Verwende möglichst dasselbe Browserprofil und denselben Dateipfad. Die HTML-Datei selbst enthält nur die Beispieldaten.

- **Datensicherung → JSON exportieren** sichert alle Klassen, Lektionen und Einträge in einer Datei. Erstelle ein Backup, bevor du die HTML-Datei verschiebst, das Gerät wechselst oder Browserdaten löschst.
- **Datensicherung → JSON importieren** stellt das Backup im Zielbrowser wieder her. Nach deiner Bestätigung ersetzt es die dort vorhandenen Daten.
