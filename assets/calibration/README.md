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

---

<!-- Ergänzungspaket FitmentScan-Grafikpaket.zip, 2026-11-29 -->

# FitmentScan – Kalibrierung

Zielordner in der App: `public/calibration/` (bestehende K3/K4 unverändert belassen).

| Schritt | Dateibasis | Varianten | Geometrie |
|---|---|---|---|
| K1 | k1-gerade | SVG, PNG | Display vorn, Oberkante oben, Lot senkrecht. |
| K2 | k2-kippen | SVG, PNG, GIF | 15° nach rechts, Drehpunkt Mitte der Unterkante, Lot fest. |
| K5 | k5-ablegen | SVG, PNG | Display unten, Kamera oben links, zwei gelbe Markierungen. |
| K6 | k6-drehen | SVG, PNG, GIF | 180° in der Tischebene, Kamera unten rechts, Markierungen fest. |

K3/K4 sind nicht Teil dieses Ergänzungspakets: die bereits eingebauten Originaldateien wurden nicht mitgeliefert und konnten deshalb nicht erneut geprüft werden. Keine vorhandenen K3/K4-Dateien löschen oder umbenennen.

K1/K2/K5/K6 sind neu gezeichnete, editierbare Vektorgrafiken im Stil der bereits gelieferten Bodenneigungs- und Sturzgrafiken, keine eingebetteten KI-Rasterbilder. Bei freiem Halten bzw. flächigem Aufliegen gibt es keine anliegende Längskante; daher keine grüne Kontaktkante. K2 und K6 sind Bewegungsschritte ohne Ruhepunkt; K1 und K5 zeigen den Ruhepunkt.

K2 GIF: 4,00 s, ungefähr 1 s Zielhaltung, Rückkehr zur Ausgangslage. K6 GIF: 4,00 s, Anheben schematisch durch weicheren Schatten, Drehung um Gerätemitte im Uhrzeigersinn, Absenken; Schleife startet anschließend wieder in K5-Ausrichtung.

## Technische Prüfung

- SVG: 720 × 480 px, ViewBox 0 0 720 480; reine Vektorelemente, Arial/Helvetica als Systemschrift, keine Skripte, Event-Handler, externen Referenzen oder eingebetteten Fonts. Interne SVG-Fragmentreferenzen sind zulässig.
- PNG: 1080 × 720 px, statisches Endbild.
- GIF: 720 × 480 px, 80-ms-Zeitbasis (12,5 fps in Bewegungsphasen), Endlosschleife. Identische Bilder werden für Standzeiten zusammengefasst. Alle GIFs < 1,5 MB.
- Deutsche Texte, keine App-Bedienelemente, keine Sensor-Messwerte. Winkelangaben sind ausschließlich Anleitungswerte.
- SVG bevorzugen; PNG als statischen Fallback und GIF für die Bewegungsanleitung nutzen. App-Schaltflächen separat implementieren. Keine automatische Kalibrierung durch das Ende eines GIFs auslösen.
- Schematische Darstellung, kein maßstäblicher Fahrzeug- oder iPhone-Konstruktionsplan. Die tatsächliche Sensorberechnung und der Einbau in der App wurden nicht getestet.

## GIF-Dateigrößen

- `k2-kippen.gif`: 210,295 Bytes, 4.00 s.
- `k6-drehen.gif`: 272,668 Bytes, 4.00 s.
