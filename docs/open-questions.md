# Offene Fragen

Stand: 2026-11-28. Diese Liste enthält Punkte aus CLAUDE.md und Punkte, die beim Anlegen des Repos aufgefallen sind.

## Repository und Projekt

1. **Repository-Name:** Auftraggeber wünscht `FitmentScan`. Das Repo heißt noch `Fitment-Scan` (Remote `lightblue87/Fitment-Scan`). **Umbenennung muss im GitHub-Repo-Einstellungsmenü erfolgen**; die Session kann das nicht. Danach die Remote-URL aktualisieren.
2. **Lizenz:** Erledigt. Proprietär, alle Rechte vorbehalten (`LICENSE`).
3. **Projekt-Slug:** `fitmentscan` im `package.json` übernommen, bitte bestätigen.

## Marke, Domain, Store

4. Markenprüfung ist nicht erfolgt. **Prüfcheckliste liegt vor** (`trademark-checklist.md`); die Prüfung selbst ist offen.
5. Domain/Subdomain `fitmentscan.lichtblau.vip`: DNS-Zugriff und Freigabe ausstehend.
6. iOS Bundle ID `vip.lichtblau.fitmentscan`: Verfügbarkeit im Apple-Developer-Konto prüfen.

## Branding

7. Logo fehlt. Der Auftraggeber liefert es. Bis dahin hat das Manifest **keine** Icons, daher ist die PWA noch nicht installierbar.
8. Maskable- und native App-Icons werden erst nach Freigabe des Logos erzeugt.

## Hosting und Auslieferung

9. Cloudflare Pages: **nur dokumentiert** (`deployment.md`). Konto, Verbindung und DNS sind nicht eingerichtet und brauchen Freigabe.
10. Service Worker und Offline-Modus: **Später** (Auftraggeber). Werkzeug noch nicht entschieden.

## Messung und Technik

11. Testfahrzeug: aktuelle ET, Breite, Reifen, Spurplatte und Sturz des Audi S4 B9 Avant müssen erhoben werden.
12. Verfügbar: Messschieber und Neigungsmesser/Wasserwaage. **Nicht** verfügbar: Messuhr und Achsvermessung. Folge: Die Sturz-Referenz ist nur grob, ein Gate-Nachweis für den Sturz braucht ein genaueres Referenzmittel.
13. Entschieden: **markerlos** (Auto Scan) zuerst. Kein Precision Scan in dieser Phase. Die Option bleibt dokumentiert.
14. Welche lokale Detektions- und Rekonstruktionspipeline ist auf iOS schnell und stabil genug?
15. Welche Reifenmodelle und Konturdaten sind verfügbar und lizenzierbar?
16. Entschieden: Standardreserve **5 mm** (außen und innen) für „OEM / Daily“. Frei wählbar, keine Sicherheitsnorm.

## Native Option

17. Bestätigt: Mac und iPhone mit LiDAR stehen zur Verfügung. Damit ist der Vergleich PWA / native RGB / native RGB+LiDAR möglich.
18. Apple-Developer-Mitgliedschaft: Freigabe für Kosten und Konto ausstehend.
19. Entschieden: Der native ARKit-Spike startet **nach dem PWA-Gate**.

## Produkt

20. Englisch (i18n): **Später**. Bis dahin Texte in Deutsch.
21. Bei P0-Fehlschlag: Entscheidung zwischen PWA-Optimierung, Precision Scan und nativem Spike ist eine Freigabe-Entscheidung des Auftraggebers.
