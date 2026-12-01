# FitmentScan

**Scan. Calculate. Fit.** – 3D Wheel Fitment & Camber Analysis

Mobile-first PWA, die Radhausgeometrie aus einem geführten Kamerascan erfasst und daraus
ET-Bereiche, Spurplatten, Sturzänderungen und Kollisionsreserven berechnet.

> **Status: Phase 0 (technischer Spike).** Es gibt noch keine validierte Messung.
> Die App enthält eine geführte Sturzmessung per Neigungssensor (nicht validiert) und einen Kamera-Test.
> Aufbau: Start, Messen, Verlauf, Mehr (siehe `docs/architecture.md`).
> Ergebnisse dieses Projekts sind keine Freigängigkeits-, TÜV- oder Betriebssicherheitsaussage.

Verbindliche Vorgaben und Fachlogik: [`CLAUDE.md`](./CLAUDE.md).

## Entwicklung

Voraussetzung: Node.js 22 LTS, npm.

```bash
npm install
npm run dev        # Entwicklungsserver (HTTPS für Kamera-Tests ggf. separat einrichten)
npm run typecheck  # TypeScript strict
npm run lint       # ESLint
npm test           # Vitest (Fitment-Engine, deterministische Referenzfälle)
npm run build      # Typecheck + Produktions-Build nach dist/
```

Kamerazugriff funktioniert nur in einem sicheren Kontext (HTTPS oder localhost).

## Struktur

| Pfad | Inhalt |
|---|---|
| `src/domain/fitment/` | Reine Fitment-Mathematik (ET, Sturz, Reifenmodell, Rotation). Keine Browser-/React-Abhängigkeit. |
| `src/features/camera/` | Kamera-Spike (nur Anzeige, keine Erkennung) |
| `src/domain/inclinometer/`, `src/features/inclinometer/` | Sturzmessung per Neigungssensor mit Umschlagmessung, Geräte- und Bodenkalibrierung |
| `src/storage/` | Lokale Speicherung (localStorage, Übergang bis IndexedDB) |
| `src/platform/` | Capability Detection, später Plattformverträge |
| `src/app/` | App-Hülle, Hash-Router, gemeinsamer Zustand, Seiten (`screens/`), Styles |
| `src/components/` | Gemeinsame Oberflächenbausteine (Navigation, Rad-Übersicht, Sensor-Freigabe) |
| `tests/unit/` | Deterministische Referenztests (CLAUDE.md, Abschnitt 13.1) |
| `contracts/` | Plattformneutrale Datenverträge (Vorbereitung für eine native iOS-Option) |
| `docs/` | Architektur, Messvalidierung, Grenzen, native Option, offene Fragen, Entscheidungen |

## Dokumentation

- [Architektur](./docs/architecture.md)
- [Messvalidierung und Testplan](./docs/measurement-validation.md)
- [Grenzen und Annahmen](./docs/limitations.md)
- [Sturzmessung mit dem Neigungssensor](./docs/inclinometer.md)
- [Briefing für Anleitungsgrafiken](./docs/illustration-briefing.md)
- [Native iPhone-Option](./docs/native-ios.md)
- [Offene Fragen](./docs/open-questions.md)
- [Deployment (nur dokumentiert)](./docs/deployment.md)
- [Prüfcheckliste Markenname](./docs/trademark-checklist.md)
- [Entscheidungen (ADR)](./docs/decisions/)

## Lizenz

Proprietär, alle Rechte vorbehalten (siehe [`LICENSE`](./LICENSE)).
