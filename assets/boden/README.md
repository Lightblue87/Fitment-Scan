<!-- Vom Auftraggeber geliefert (FitmentScan-Grafikpaket.zip, 2026-11-29). Ausgelieferte Dateien liegen in public/boden/. -->

# FitmentScan – Bodenneigung

Vorgeschlagener Zielordner: `public/boden/` (bei abweichendem Routing entsprechend anpassen).

| Schritt | Dateibasis | Varianten | Geometrie |
|---|---|---|---|
| B1 | b1-boden-a | SVG, PNG | Lineal quer zum Fahrzeug, Display unten, Kamera zum Fahrzeug. |
| B2 | b2-boden-b | SVG, PNG, GIF | 180° um die Hochachse, Display bleibt unten, Kamera außen. |

B2: 4,00 s; Lineal und Fahrzeug bleiben fest. Grüne Markierung am Gerät kennzeichnet die Oberkante zur Orientierung, keine seitliche Kontaktkante. Das iPhone ist zur Erkennbarkeit schematisch vergrößert. Die bestehenden B1/B2-Dateien wurden unverändert übernommen und auf Dateiformat und sichtbare Endlagen geprüft.

## Technische Prüfung

- SVG: 720 × 480 px, ViewBox 0 0 720 480; reine Vektorelemente, Arial/Helvetica als Systemschrift, keine Skripte, Event-Handler, externen Referenzen oder eingebetteten Fonts. Interne SVG-Fragmentreferenzen sind zulässig.
- PNG: 1080 × 720 px, statisches Endbild.
- GIF: 720 × 480 px, 80-ms-Zeitbasis (12,5 fps in Bewegungsphasen), Endlosschleife. Identische Bilder werden für Standzeiten zusammengefasst. Alle GIFs < 1,5 MB.
- Deutsche Texte, keine App-Bedienelemente, keine Sensor-Messwerte. Winkelangaben sind ausschließlich Anleitungswerte.
- SVG bevorzugen; PNG als statischen Fallback und GIF für die Bewegungsanleitung nutzen. App-Schaltflächen separat implementieren. Keine automatische Kalibrierung durch das Ende eines GIFs auslösen.
- Schematische Darstellung, kein maßstäblicher Fahrzeug- oder iPhone-Konstruktionsplan. Die tatsächliche Sensorberechnung und der Einbau in der App wurden nicht getestet.

## GIF-Dateigrößen

- `b2-boden-b.gif`: 150,623 Bytes, 4.00 s.
