# Native iPhone-Option

Stand: Phase 0. Quelle: CLAUDE.md, Abschnitt 9.5 und 17, Schritt 2.

Die PWA ist der Startpunkt. Eine **eigenständige SwiftUI-App** mit nativer Scan-Pipeline ist eine
ausdrücklich offene Produktoption, keine bloße WebView-Hülle. Capacitor wird nicht als unumkehrbare
Architektur festgelegt.

## Optionen

| Ansatz | Einsatz | Abwägung |
|---|---|---|
| PWA | Plattformübergreifender Einstieg | Kein ARKit; browserabhängige Kamerakalibrierung |
| Capacitor + native Plugins | Web-UI mit nativer Scanansicht | Bridge-Aufwand, keine Einzelframes über JS-Bridge |
| Eigenständige SwiftUI-App | Volle native Erfahrung, ARKit, optional LiDAR | Separate UI, Xcode/macOS, native Tests |

## Sensor- und Pipeline-Fähigkeiten (zu verifizieren)

- ARKit: Welttracking, metrische Kameraposen, Intrinsik, Trackingqualität. Tracking allein ist kein Nachweis millimetergenauer Messung.
- LiDAR (nur kompatible Geräte): `sceneDepth` / `smoothedSceneDepth` mit Konfidenz. Nicht blind als Radhauskontur übernehmen.
- Ohne LiDAR: ARKit plus RGB-Mehransichten-Triangulation, optional Referenzmarker.
- Vision / Core ML für Segmentierung, Landmarken und OCR. Modellkonvertierung und Lizenz getrennt prüfen.

Alle genannten APIs sind vor Nutzung anhand der offiziellen Apple-Dokumentation zu verifizieren.
Diese Datei ist ein Ausgangspunkt und keine geprüfte API-Referenz.

## Gemeinsame Fachlogik

- Die TypeScript-Fitment-Engine bleibt Referenzimplementierung.
- Bei einer nativen Umsetzung wird entweder ein getesteter Swift-Port mit Paritätstests oder ein portabler Kern (z. B. Rust mit WASM/FFI) gewählt. Keine zweite abweichende Rechenlogik ohne Paritätstests.
- Gemeinsame Fixtures in `tests/fixtures/` liefern dieselben erwarteten Ergebnisse für TypeScript (Vitest) und Swift (XCTest).

## Verträge

Versionierte, sprachneutrale Schemas für `WheelSpec`, `ScanSession`, `Measurement`,
`ObservedSurface`, `FitmentScenario` und `CollisionResult` liegen unter `contracts/` (siehe dort).

## Kriterien für einen vorgezogenen nativen ARKit-Spike

Ein nativer Spike wird vorgeschlagen, wenn einer dieser Punkte eintritt:

1. Der PWA-Spike erreicht die Gate-Kriterien aus Phase 0 nicht (Maßstab, Abstand/Sturz gegen Referenz).
2. Die Kamera-Intrinsik kann im Browser nicht ausreichend bestimmt werden.
3. Die Scan-Zeit überschreitet das Ziel (< 60 s) deutlich wegen Verarbeitung im Browser.

Der Spike vergleicht dieselben Zielgrößen (Außenabstand, Sturz) an derselben unabhängigen Referenz:
PWA gegen native RGB gegen native RGB+LiDAR. Dokumentiert werden Fehlerverteilung, Ausfallquote,
Scanzeit, Wiederholbarkeit und Geräteabdeckung.

## Voraussetzungen und Blocker

- Verfügbar laut Auftraggeber: Mac und iPhone mit LiDAR. Damit ist der Vergleich PWA / native RGB / native RGB+LiDAR möglich. Gerätetyp und iOS-Version im Testprotokoll festhalten.
- Ohne Mac oder Testgerät würde die native Validierung als **Blocker** gelten, nicht als bestanden.
- Kein Apple-Developer-Konto vorhanden, nur eine private Apple-ID. Für den nativen Spike auf dem eigenen iPhone ist die Signierung mit persönlichem Team in Xcode zu prüfen. TestFlight und App Store brauchen eine kostenpflichtige Mitgliedschaft (Freigabe nötig). Bundle-ID-Vorschlag `vip.lichtblau.fitmentscan`.
- Keine Registrierung, Gebühren oder Veröffentlichung ohne ausdrückliche Freigabe.
