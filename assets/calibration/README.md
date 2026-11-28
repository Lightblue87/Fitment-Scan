<!-- Vom Auftraggeber geliefert (FitmentScan-Kalibrierung.zip, 2026-11-28). Ausgelieferte Dateien liegen in public/calibration/. -->

# FitmentScan – Sensor-Kalibrierung

## Assets
- `01-position-aufrecht.svg` / PNG: erste Messposition (Display sichtbar).
- `02a-drehbewegung.gif`: reine Demonstration der 180°-Drehung um die horizontale Querachse. Schleife ist keine echte Messung und löst keine Kalibrierung aus.
- `02-position-kopfueber.svg` / PNG: zweite Messposition (Rückseite sichtbar, Kameramodul unten rechts).

## App-Ablauf
1. Position 1 anzeigen, Button **Kalibrieren**. Messwerte ausschließlich nach Nutzeraktion erfassen und Stabilität prüfen. Bei Fehler in Schritt 1 bleiben.
2. Nach gültiger erster Messung Schritt 2 anzeigen: Dreh-GIF optional als Hilfe, statische Zielposition dauerhaft verfügbar. Button **Kalibrieren**. Keine automatische zweite Messung; der Nutzer muss erneut tippen.
3. Erst nach gültiger zweiter Messung und Prüfung des Kalibrieralgorithmus Erfolg anzeigen. Wiederholung bei Fehler ermöglichen.

## Hinweise
Die Drehung ist als Pitch um die horizontale Querachse dargestellt, basierend auf der gelieferten Skizze. Die gleiche physische Seitenkante bleibt an der Referenzfläche. Die Anleitung ersetzt keine Prüfung des tatsächlichen Sensorkalibrieralgorithmus und belegt keine Messgenauigkeit. Das GIF zeigt Beispielwinkel, keine Sensordaten. Bei reduzierter Bewegung nur die statischen Bilder anzeigen. Buttons und Status gehören in die App, nicht in die Grafiken.
