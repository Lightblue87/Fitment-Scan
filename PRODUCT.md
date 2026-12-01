# Product

<!-- impeccable:product-schema 1 -->

> Erstellt am 2026-12-01 aus CLAUDE.md, Repository und Gesprächsverlauf. Hauptnutzer, Messsituation
> und Tonalität vom Auftraggeber am 2026-12-01 bestätigt.

## Platform

web

PWA für iOS Safari, installierte iOS-PWA und Android Chrome. Eine eigenständige native iPhone-App
(SwiftUI/ARKit) ist als Option offen gehalten, aber nicht beschlossen (siehe `docs/native-ios.md`).

## Users

- **Primär (bestätigt):** die Tuning-Community, öffentlich: Enthusiasten, Fahrer tiefergelegter
  Fahrzeuge, Felgenkäufer. Typische Fragen: Wie viel Platz habe ich außen? Welche ET passt?
  Wie viel Sturz bräuchte ich?
- **Erster Tester:** der Auftraggeber am eigenen Fahrzeug (Audi S4 B9 Avant, 20 × 9 ET28).
  Phase 0, technischer Prototyp.
- **Später möglich:** Werkstätten; nicht primär.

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
- Gemessen wird **allein**: eine Hand hält das Lineal an der Felge, die andere das iPhone (bestätigt).
  Der Bildschirm zeigt bei einigen Schritten nach unten oder vom Nutzer weg; Töne und Blitz
  ersetzen dann den Blick auf den Bildschirm.
- **Garage oder Halle und draußen** (bestätigt): Kunstlicht ebenso wie Sonne und Blendung,
  draußen ggf. Kälte oder Nässe.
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
- Offen vor einem öffentlichen Start für die Community: Markenprüfung, Impressum und
  Datenschutzerklärung (nicht erstellt; keine Rechtsberatung durch die App-Entwicklung).

## Brand Commitments

- Name **FitmentScan**, Slogan „Scan. Calculate. Fit.“
- Logo, Splash und horizontales Logo geliefert (`assets/brand/`); App-Farben daran angeglichen
  (Hintergrund `#0c0e14`, Grün `#41f289`).
- Anleitungsgrafiken geliefert (`assets/calibration/`, `assets/boden/`, `assets/sturz/`).
- Sprache Deutsch, Englisch später.
- Ansprache per **Du, sachlich-technisch**: kurz, präzise, ehrlich über Grenzen (bestätigt).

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
- Lesbar bei Sonne und Blendung (draußen) wie bei Kunstlicht: ausreichender Kontrast ist Pflicht.
- Bei „Bewegung reduzieren“ statische Grafiken statt Animationen.
- Rückmeldung über Ton und Blitz, wenn der Bildschirm nicht sichtbar ist.
