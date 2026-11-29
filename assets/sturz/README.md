<!-- Vom Auftraggeber geliefert (FitmentScan-Grafikpaket.zip, 2026-11-29). Ausgelieferte Dateien liegen in public/sturz/. -->

# FitmentScan – Sturzmessung

Vorgeschlagener Zielordner: `public/sturz/` (bei abweichendem Routing entsprechend anpassen).

| Schritt | Dateibasis | Varianten | Geometrie |
|---|---|---|---|
| S1 | s1-sturz-a | SVG, PNG | Felgenhörner, kein Reifenkontakt, rechte iPhone-Kante am Lineal. |
| S2 | s2-sturz-b | SVG, PNG, GIF | Querachse ins Lineal, gleiche Kante, kopfüber, Kamera unten rechts. |
| S3 | s3-seiten | SVG, PNG | Links hinter dem Rad nach vorn blicken; rechts vor dem Rad nach hinten blicken. |

S1/S2: Vorderachse links, Blick in Fahrtrichtung. Fahrzeuginnenseite rechts, gemeinsamer negativer Sturz von 5° (übertrieben dargestellt). S2: 4,48 s; Drehwinkel als Bewegungsbeispiel, keine Messwerte. Bestehende S1/S2-Dateien wurden unverändert übernommen und auf Dateiformat und sichtbare Endlagen geprüft.

S3 wurde als echte Vektorgrafik neu erstellt: Blickpfeile laufen nun parallel zur Fahrzeuglängsachse, nicht quer zum Fahrzeug. Fahrtrichtung ist explizit markiert. Kein Badge erforderlich, da optionaler Orientierungsschritt.

## Technische Prüfung

- SVG: 720 × 480 px, ViewBox 0 0 720 480; reine Vektorelemente, Arial/Helvetica als Systemschrift, keine Skripte, Event-Handler, externen Referenzen oder eingebetteten Fonts. Interne SVG-Fragmentreferenzen sind zulässig.
- PNG: 1080 × 720 px, statisches Endbild.
- GIF: 720 × 480 px, 80-ms-Zeitbasis (12,5 fps in Bewegungsphasen), Endlosschleife. Identische Bilder werden für Standzeiten zusammengefasst. Alle GIFs < 1,5 MB.
- Deutsche Texte, keine App-Bedienelemente, keine Sensor-Messwerte. Winkelangaben sind ausschließlich Anleitungswerte.
- SVG bevorzugen; PNG als statischen Fallback und GIF für die Bewegungsanleitung nutzen. App-Schaltflächen separat implementieren. Keine automatische Kalibrierung durch das Ende eines GIFs auslösen.
- Schematische Darstellung, kein maßstäblicher Fahrzeug- oder iPhone-Konstruktionsplan. Die tatsächliche Sensorberechnung und der Einbau in der App wurden nicht getestet.

## GIF-Dateigrößen

- `s2-sturz-b.gif`: 139,500 Bytes, 4.48 s.
