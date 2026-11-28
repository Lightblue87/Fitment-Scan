# Offene Fragen

Stand: 2026-11-28. Diese Liste enthält Punkte aus CLAUDE.md und Punkte, die beim Anlegen des Repos aufgefallen sind.

## Repository und Projekt

1. **Repository-Name:** CLAUDE.md nennt `FitmentScan`. Das verbundene Repository heißt `lightblue87/fitment-scan`. Soll der Name angeglichen werden?
2. **Lizenz:** Noch nicht festgelegt.
3. **Projekt-Slug:** `fitmentscan` im `package.json` übernommen, bitte bestätigen.

## Marke, Domain, Store

4. Markenprüfung (DPMA, TMview/EUIPO), App-Store-Namensprüfung und Domainprüfung sind nicht erfolgt.
5. Domain/Subdomain `fitmentscan.lichtblau.vip`: DNS-Zugriff und Freigabe ausstehend.
6. iOS Bundle ID `vip.lichtblau.fitmentscan`: Verfügbarkeit im Apple-Developer-Konto prüfen.

## Branding

7. Logo, finale Farben und Icons fehlen. Das Manifest hat **keine** Icons, daher ist die PWA noch nicht installierbar.
8. Maskable- und native App-Icons werden erst nach Freigabe des Logos erzeugt.

## Hosting und Auslieferung

9. Cloudflare-Pages-Konto und Verbindung zum Repository sind nicht eingerichtet.
10. Service Worker und Offline-Modus sind noch nicht implementiert (Werkzeug z. B. vite-plugin-pwa, noch nicht entschieden und nicht geprüft).

## Messung und Technik

11. Testfahrzeug: aktuelle ET, Breite, Reifen, Spurplatte und Sturz des Audi S4 B9 Avant müssen erhoben werden.
12. Welche Referenzmessmittel stehen zur Verfügung (Messschieber, Messuhr, Achsvermessung)?
13. Precision Scan: welcher Markertyp (ArUco oder AprilTag) und wie wird das Druckmaß geprüft?
14. Welche lokale Detektions- und Rekonstruktionspipeline ist auf iOS schnell und stabil genug?
15. Welche Reifenmodelle und Konturdaten sind verfügbar und lizenzierbar?
16. Standardreserve 5 mm: nur UI-Beispiel, oder Default für die Profile „OEM / Daily“?

## Native Option

17. Steht ein Mac und ein reales iPhone (mit und ohne LiDAR) für einen nativen Spike zur Verfügung?
18. Apple-Developer-Mitgliedschaft: Freigabe für Kosten und Konto ausstehend.
19. Soll der native ARKit-Spike bereits vor Abschluss des PWA-Spikes beginnen?

## Produkt

20. Sprache: Deutsch zuerst. Ab wann soll Englisch (i18n) vorbereitet werden?
21. Bei P0-Fehlschlag: Entscheidung zwischen PWA-Optimierung, Precision Scan und nativem Spike ist eine Freigabe-Entscheidung des Auftraggebers.
