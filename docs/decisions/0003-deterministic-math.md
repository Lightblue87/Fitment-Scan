# ADR 0003: Deterministische Mathematik für ET, Sturz und Kollision

- **Status:** Akzeptiert
- **Datum:** 2026-11-28

## Entscheidung

KI dient nur zur visuellen Erkennung. Alle ET-, Sturz-, Geometrie- und Kollisionsberechnungen sind
deterministische, testbare Funktionen. Ungültige Eingaben werfen Fehler. `null` bedeutet unbekannt.

## Begründung

Eine KI-Schätzung darf nicht als scheinbar exakte Millimeterangabe erscheinen. Die Engine ist durch
Referenzfälle aus CLAUDE.md, Abschnitt 13.1, abgesichert.
