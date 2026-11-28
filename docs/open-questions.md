# Offene Fragen

Stand: 2026-11-28. Diese Liste enthält Punkte aus CLAUDE.md und Punkte, die beim Anlegen des Repos aufgefallen sind.

## Repository und Projekt

1. **Repository-Name:** Auftraggeber benennt das Repo in GitHub selbst in `FitmentScan` um. Danach die Remote-URL aktualisieren.
2. **Lizenz:** Erledigt. Proprietär, alle Rechte vorbehalten (`LICENSE`).
3. **Projekt-Slug:** `fitmentscan` im `package.json` übernommen, bitte bestätigen.

## Marke, Domain, Store

4. Markenprüfung ist nicht erfolgt. **Prüfcheckliste liegt vor** (`trademark-checklist.md`); die Prüfung selbst ist offen.
5. Domain `lichtblau.vip` gehört dem Auftraggeber, DNS liegt bei Cloudflare. Subdomain `fitmentscan.lichtblau.vip` erst nach Freigabe.
6. Kein Apple-Developer-Konto, nur eine private Apple-ID. Bundle ID `vip.lichtblau.fitmentscan` kann erst mit Konto reserviert werden. Für private Gerätetests ist Signierung mit persönlichem Team in Xcode zu prüfen (Einschränkungen laut Apple-Doku verifizieren).

## Branding

7. Erledigt: Logo, Splash und horizontales Logo geliefert (`assets/brand/`). PWA- und iOS-Icons erzeugt. Installation auf echten Geräten noch ungetestet.
8. Erledigt: App-Farben an die Logos angeglichen (`#0c0e14`, `#41f289`). Native App-Icon (1024 px) erst bei nativer App.

## Hosting und Auslieferung

9. Cloudflare Pages: **nur dokumentiert** (`deployment.md`). Konto, Verbindung und DNS sind nicht eingerichtet und brauchen Freigabe.
10. Service Worker und Offline-Modus: **Später** (Auftraggeber). Werkzeug noch nicht entschieden.

## Messung und Technik

11. Testfahrzeug: 20 × 9 ET28 Wheelforce an beiden Achsen, 245/30 R20 Bridgestone Potenza Sport, original DCC, keine Spurplatten. Offen: Ist-Sturz unbekannt; Werks-Sollwert nicht belegt (Quelle: erWin oder Achsvermessungsprotokoll; Fahrwerks-PR-Nummer vom Fahrzeugdatenträger nötig).
12. Verfügbar: Messschieber und Neigungsmesser/Wasserwaage. **Nicht** verfügbar: Messuhr und Achsvermessung. Folge: Die Sturz-Referenz ist nur grob, ein Gate-Nachweis für den Sturz braucht ein genaueres Referenzmittel.
13. Entschieden: **markerlos** (Auto Scan) zuerst. Kein Precision Scan in dieser Phase. Die Option bleibt dokumentiert.
14. Welche lokale Detektions- und Rekonstruktionspipeline ist auf iOS schnell und stabil genug?
15. Reifen-Konturdaten: aktuell **keine** verfügbar. Es gilt das nominale Reifenmodell.
16. Entschieden: Standardreserve **5 mm** (außen und innen) für „OEM / Daily“. Frei wählbar, keine Sicherheitsnorm.

## Native Option

17. Bestätigt: Mac und iPhone mit LiDAR stehen zur Verfügung. Damit ist der Vergleich PWA / native RGB / native RGB+LiDAR möglich.
18. Apple-Developer-Mitgliedschaft: Freigabe für Kosten und Konto ausstehend.
19. Entschieden: Der native ARKit-Spike startet **nach dem PWA-Gate**.

## Produkt

20. Englisch (i18n): **Später**. Bis dahin Texte in Deutsch.
21. Bei P0-Fehlschlag: Auftraggeber ist mit dem Vorgehen einverstanden. Claude legt die Messdaten vor und schlägt PWA-Optimierung oder nativen Spike vor; die Entscheidung trifft der Auftraggeber.

## Neigungssensor

22. Sturzmessung per Smartphone-Neigungssensor ist eingebaut (`inclinometer.md`). Auf dem iPhone getestet: Blitz und Kalibrierung funktionieren. Offen: Messung am Fahrzeug; Vergleich mit einer Achsvermessung, um die Genauigkeit zu belegen.
