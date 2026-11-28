# Grenzen und Annahmen

Stand: Phase 0. Quelle: CLAUDE.md, Abschnitte 2, 4, 5 und 7.

## Produktgrenzen

- Eine statische optische Vermessung ist **keine** verbindliche Freigängigkeitsprüfung.
- Keine Aussage über Zulässigkeit, Betriebssicherheit, TÜV-Abnahme oder Fahrwerksfreigabe.
- Dynamischer Freigang (Einfedern, Lenkeinschlag, Last) ist aus einem statischen Scan nicht ableitbar.
- Bremssattelfreigang lässt sich aus ET und Felgenbreite allein nicht bestimmen.

## Mathematische Annahmen

- ET-Vergleich gilt nur bei gleichem Sturz und nomineller Felgengeometrie.
- Die ET-Fenster-Formel setzt gleiche Sturzlage und gleiche relevante Messhöhe voraus.
- Sturzformel beschreibt einen Messpunkt auf einer definierten Höhe, nicht die Reifenoberfläche.
- Reifenmaße sind nominelle Näherungen, keine gemessenen Durchmesser unter Last.
- Sturzsimulationen sind hypothetisch, solange die Fahrwerkskinematik nicht gemessen ist.
- Die Reserve (z. B. 5 mm) ist eine frei wählbare Zielgröße, keine Sicherheitsnorm.

## Messgrenzen (geplant, noch nicht nachgewiesen)

- Markerlose Scans liefern ohne belastbare metrische Referenz nur Geometrie bis auf einen Maßstab.
- Reprojektionsfehler belegt keine metrische Genauigkeit.
- Verdeckte Bereiche (innerer Radlauf, Bremse, Federbein) bleiben unbekannt, sie werden nicht ergänzt.
- Die Entwicklungsziele (≤ 2 mm, ≤ 0,2°) sind **Ziele**, keine zugesagten Eigenschaften.
- Glänzende Karosserien, polierte Felgen, schwarze Reifen und repetitive Speichen sind kritische Testfälle.

## Plattformgrenzen

- iOS Safari und installierte iOS-PWA: kein WebXR, kein direkter ARKit- oder LiDAR-Zugriff.
- Bewegungssensoren nur per Capability Detection und nach Berechtigung.
- WebGPU garantiert weder Modellkompatibilität noch Performance.
- Speicherquoten und Eviction des Browsers können Modelle und Scans verwerfen.
