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

## App-Struktur (Oberfläche)

Seit 2026-12-01 gegliedert in Seiten mit unterer Navigationsleiste. Hash-Routing (`src/app/router.ts`)
ohne zusätzliche Bibliothek: funktioniert auf statischem Hosting und offline, Zurück-Knopf und Direktlinks
funktionieren.

| Route | Seite | Inhalt |
|---|---|---|
| `#/` | Start | Bereitschafts-Checkliste (Sensor, Kalibrierung, Standort), letzte Messungen je Rad |
| `#/messen` | Messen | Standort, Radauswahl als Draufsicht |
| `#/messen/FL` usw. | Rad | Geführter Ablauf: 1 Boden → 2 Sturz → 3 Ergebnis |
| `#/zusammenfassung` | Zusammenfassung | Alle vier Räder am Standort, Unterschied links/rechts je Achse |
| `#/verlauf` | Verlauf | Messungen nach Standort gruppiert, Details, Löschen |
| `#/mehr` | Mehr | Kalibrierung, Signale (Blitz), Sensor-Diagnose, Hinweise, Kamera-Test |
| `#/kalibrierung` | Kalibrierung | Status, Voraussetzungen, geführter Kalibrier-Dialog |
| `#/kamera` | Kamera-Test | Entwicklungsansicht |

**Fokusmodus:** Auf der Radseite ist die Navigationsleiste ausgeblendet; die jeweilige Hauptaktion sitzt in
einer festen Leiste am unteren Rand (`src/components/ActionDock.tsx`), immer an derselben Stelle. Nach dem
Speichern führt „Weiter: …“ zum nächsten ungemessenen Rad (Reihenfolge vorne links → vorne rechts →
hinten rechts → hinten links), nach vier Rädern zur Zusammenfassung.

Produktkontext für Designarbeit: `PRODUCT.md`.

**Lesbarkeit draußen (Audit 2026-12-01):** Nebentext mindestens 8:1 (dunkel) bzw. 7,9:1 (hell);
Unterstützung für „Kontrast erhöhen“ (`prefers-contrast: more`); Anleitungsgrafiken antippbar mit
Vollbildansicht (hochkant um 90° gedreht); Tippflächen mindestens 44 px; Animationen als WebP, wo kleiner
als das GIF (K2, K4, K6), sonst GIF.

Gemeinsamer Zustand (`src/app/AppState.tsx`): Bewegungssensor, Kalibrierung, Standort, Messungen.
Er liegt über allen Seiten, damit der Sensor beim Seitenwechsel aktiv bleibt. Die Kamera für das
Blitz-Signal wird nur auf Mess- und Kalibrierseiten offen gehalten.

## Verzeichnisse

Siehe `README.md`. Leere Module wurden bewusst nicht angelegt (CLAUDE.md, Abschnitt 10).

## Datenkonventionen

- Längen mm, Winkel in Grad an der Schnittstelle.
- `null` bedeutet unbekannt, nie `0` als Ersatzwert.
- Ungültige Eingaben werfen `RangeError` statt Zahlen zu erfinden.
- Messwerte tragen Herkunft (`measured`, `derived`, `user_input`, `nominal`, `synthetic`) und Status (siehe `contracts/`).
