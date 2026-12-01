# Product

<!-- impeccable:product-schema 1 -->

> Erstellt am 2026-12-01 aus CLAUDE.md, Repository und Gesprächsverlauf. Die Interviewfragen zu
> Hauptnutzer, Messsituation und Tonalität blieben unbeantwortet; diese Angaben sind als
> **abgeleitet** markiert und bei Gelegenheit zu bestätigen.

## Platform

web

PWA für iOS Safari, installierte iOS-PWA und Android Chrome. Eine eigenständige native iPhone-App
(SwiftUI/ARKit) ist als Option offen gehalten, aber nicht beschlossen (siehe `docs/native-ios.md`).

## Users

- **Aktuell (abgeleitet):** Der Auftraggeber selbst als erster Nutzer und Tester am eigenen Fahrzeug
  (Audi S4 B9 Avant, 20 × 9 ET28). Phase 0, technischer Prototyp.
- **Zielgruppe laut Briefing:** Tuning- und Motorsport-Enthusiasten, Fahrer tiefergelegter Fahrzeuge,
  Felgenkäufer und Werkstätten. Typische Fragen: Wie viel Platz habe ich außen? Welche ET passt?
  Wie viel Sturz bräuchte ich?

## Product Purpose

Die sichtbare Radgeometrie mit dem Smartphone erfassen und daraus Felgen-, ET-, Spurplatten- und
Sturzänderungen nachvollziehbar berechnen. Heute umgesetzt: Sturzmessung per Neigungssensor mit
Umschlagmessung, Geräte- und Bodenkalibrierung. Ziel ist ein geführter Kamerascan (noch nicht umgesetzt).

Erfolg heißt: eine reale Messung mit ehrlicher Unsicherheit, gegen eine unabhängige Referenz geprüft.

## Positioning

Verbindung aus realem Fahrzeugscan, räumlicher Vermessung, deterministischer Geometrie und geführter
Simulation, ohne Fahrzeugdatenbank. Leitsatz: „Lieber eine nachvollziehbare, unvollständige Messung als
eine optisch überzeugende, aber falsche Millimeterangabe.“

## Operating Context

- Gemessen wird am stehenden Fahrzeug, Räder geradeaus, auf möglichst ebenem Boden.
- **Abgeleitet:** häufig allein; eine Hand hält das Lineal an der Felge, die andere das iPhone.
  Der Bildschirm zeigt bei einigen Schritten nach unten oder vom Nutzer weg; Töne und Blitz
  ersetzen dann den Blick auf den Bildschirm.
- **Abgeleitet:** Garage oder draußen; wechselndes Licht.
- Werkzeug: gerades Lineal (Felge, Boden), Türrahmen und Tisch für die Kalibrierung.

## Capabilities and Constraints

- Deterministische Mathematik für ET, Sturz und Geometrie; KI höchstens für visuelle Erkennung.
- Keine kostenpflichtigen KI-APIs, kein zwingendes Backend, kein Upload von Fahrzeugbildern,
  keine Telemetrie. Daten bleiben lokal.
- Herkunft jedes Werts (gemessen, abgeleitet, Nutzereingabe, nominal, synthetisch) und Unsicherheit
  werden getrennt geführt; `null` heißt unbekannt.
- Keine Aussage zu TÜV, Zulässigkeit, Betriebssicherheit oder dynamischem Freigang.
- Genauigkeit des Smartphone-Sensors ist nicht validiert. Referenz: Messschieber und Neigungsmesser;
  keine Achsvermessung verfügbar.
- Hosting: Cloudflare Worker (statische Assets); Domain `lichtblau.vip`, Subdomain noch nicht freigegeben.

## Brand Commitments

- Name **FitmentScan**, Slogan „Scan. Calculate. Fit.“
- Logo, Splash und horizontales Logo geliefert (`assets/brand/`); App-Farben daran angeglichen
  (Hintergrund `#0c0e14`, Grün `#41f289`).
- Anleitungsgrafiken geliefert (`assets/calibration/`, `assets/boden/`, `assets/sturz/`).
- Sprache Deutsch, Englisch später.
- **Abgeleitet:** Ansprache per Du, sachlich-technisch, kurz, ehrlich über Grenzen (bisheriger Stil,
  ohne Widerspruch geblieben).

## Evidence on Hand

- Erste Gerätetests auf dem iPhone des Auftraggebers: Blitz-Signal und Kalibrierung funktionieren.
- Noch keine Messung am Fahrzeug, keine Referenzvergleiche, keine Nutzerstimmen. Nichts davon erfinden.

## Product Principles

1. Ehrlichkeit vor Präzisionsanschein: Unsicherheit und nicht Erfasstes sichtbar machen.
2. Messen mit einer Hand: eine klare nächste Aktion, immer an derselben Stelle.
3. Führen statt erklären: Grafik und eine kurze Zeile statt Textblöcken.
4. Lokal und privat: keine Konten, keine Uploads.
5. Fachlogik getrennt von Oberfläche und Plattform, damit eine native App später möglich bleibt.

## Accessibility & Inclusion

- Farbe nie als einziges Statusmerkmal (Briefing).
- Große Tippflächen; Bedienung mit einer Hand.
- Bei „Bewegung reduzieren“ statische Grafiken statt Animationen.
- Rückmeldung über Ton und Blitz, wenn der Bildschirm nicht sichtbar ist.
