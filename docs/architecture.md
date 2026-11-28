# Architektur

Stand: Phase 0. Quelle: CLAUDE.md, Abschnitte 9 und 10.

## Grundsatz

Fachlogik, Scan-Datenformat, Plattformadapter und UI sind ab dem ersten Commit getrennt.
Eine spätere native Swift/SwiftUI-Oberfläche muss die Geometrie, Datenmodelle und Tests
wiederverwenden können.

## Module

```text
Camera Engine -> Quality Gate -> Detection Engine
       |                             |
       +---- Keyframe Capture -------+
                       |
                Spatial Tracking
                       |
                 Reconstruction
                       |
               Calibration / Scale
                       |
               Measurement Engine
                       |
                 Fitment Engine
                       |
               2D / 3D / Results UI
                       |
                   Local Storage
```

| Modul | Stand |
|---|---|
| Fitment Engine (`src/domain/fitment/`) | Implementiert: ET-Vergleich, ET-Fenster, vereinfachter Sturz, Reifennominalmaße, Rotation. Getestet mit den Referenzfällen aus 13.1. |
| Camera Engine | Minimal: Start/Stopp, Fehlermeldungen, Stopp bei Tab-Wechsel. |
| Quality Gate, Detection, Tracking, Reconstruction, Calibration, Measurement | Noch nicht implementiert. Erst nach Phase-0-Messung. |
| Storage (IndexedDB) | Noch nicht implementiert. |
| Simulation / 3D-Ansicht | Noch nicht implementiert. |

## Verzeichnisse

Siehe `README.md`. Leere Module wurden bewusst nicht angelegt (CLAUDE.md, Abschnitt 10).

## Datenkonventionen

- Längen mm, Winkel in Grad an der Schnittstelle.
- `null` bedeutet unbekannt, nie `0` als Ersatzwert.
- Ungültige Eingaben werfen `RangeError` statt Zahlen zu erfinden.
- Messwerte tragen Herkunft (`measured`, `derived`, `user_input`, `nominal`, `synthetic`) und Status (siehe `contracts/`).
