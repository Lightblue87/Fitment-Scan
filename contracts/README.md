# Datenverträge

Plattformneutrale, versionierte Schemas für die Scan- und Fitmentdaten
(CLAUDE.md, Abschnitt 11 und 9.5.2).

Status: **noch nicht als JSON-Schema veröffentlicht.** Die TypeScript-Typen im Code sind der
Ausgangspunkt. Vor einer nativen Umsetzung werden daraus JSON-Schemas mit Versionsfeld erzeugt und
mit gemeinsamen Fixtures aus `tests/fixtures/` abgesichert.

Verbindliche Konventionen (bereits gültig):

- `schemaVersion` in jeder Scan-Session.
- Einheiten: mm, Grad. Native Meter werden vor dem Export nach mm umgerechnet.
- `null` = unbekannt, nie `0`.
- `source`: `measured` | `derived` | `user_input` | `nominal` | `synthetic`.
- `status`: `valid` | `estimated` | `uncertain` | `not_observed` | `invalid`.
- Manuelle Korrekturen überschreiben automatische Messwerte nicht.
