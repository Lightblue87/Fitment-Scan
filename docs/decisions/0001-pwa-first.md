# ADR 0001: PWA zuerst, native iOS-Option offen halten

- **Status:** Akzeptiert (Phase 0), Vorgabe aus CLAUDE.md
- **Datum:** 2026-11-28

## Kontext

Die Zielgruppe nutzt überwiegend iPhones und Android-Geräte. Eine PWA ist plattformübergreifend
und ohne App-Store-Hürde testbar. Die Messbarkeit mit einer Browser-Kamera ist jedoch nicht
nachgewiesen.

## Entscheidung

- Die erste Version ist eine PWA für iOS Safari, installierte iOS-PWA und Android Chrome.
- Eine eigenständige native SwiftUI-App bleibt als gleichwertig vorbereitete Option offen.
- Die Fitment-Engine ist rein, ohne Browser- oder React-Abhängigkeit.

## Konsequenzen

- Plattformverträge und Fixtures werden früh definiert (`contracts/`).
- Ein Wechsel der Entwicklungspriorität braucht eine Freigabe des Auftraggebers.
- Kein Capacitor-Commitment ohne Evaluation.
