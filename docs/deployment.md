# Deployment (nur dokumentiert)

Stand: 2026-11-28. Vom Auftraggeber eingerichtet: Cloudflare Worker `fitmentscan` mit Git-Anbindung an
`Lightblue87/Fitment-Scan` (Workers Builds). Adresse: `https://fitmentscan.qgv45r5fsx.workers.dev`.
Produktionsbranch: `claude/wizardly-newton-ik0bya` (bis der Stand nach `main` übernommen ist).
Keine eigene Subdomain und keine DNS-Änderung ohne ausdrückliche Freigabe (CLAUDE.md, Abschnitte 2 und 14).

## Vorgesehener Ablauf (Cloudflare Pages)

| Einstellung | Wert |
|---|---|
| Framework | Vite (statisch) |
| Build-Befehl | `npm run build` |
| Ausgabeverzeichnis | `dist` |
| Node.js | 22 (über `.node-version` im Repo festgelegt) |
| Produktions-Branch | noch festzulegen (aktuell Entwicklungs-Branch) |

Vor einem Deploy müssen `npm run typecheck`, `npm run lint`, `npm test` und `npm run build` grün sein.

## Hinweise zu Workers Builds

- „Build erneut versuchen“ baut denselben Commit erneut. Eine geänderte Branch-Steuerung greift erst beim nächsten Push.
- Der Worker-Name in Cloudflare muss mit `name` in `wrangler.jsonc` übereinstimmen (`fitmentscan`).

## Alternative: Workers mit statischen Assets

`wrangler.jsonc` liefert `dist/` als statische Assets aus (keine Serverlogik).
Build-Befehl `npm run build`, Deploy-Befehl `npx wrangler deploy`.

## Subdomain

- Vorschlag: `fitmentscan.lichtblau.vip`
- Domain `lichtblau.vip` gehört dem Auftraggeber. DNS liegt bei Cloudflare. **Nicht eingerichtet.**
- Vor der Einrichtung: Freigabe des Auftraggebers, Markenprüfung (siehe `trademark-checklist.md`).

## HTTPS und Kamera

Die Kamera funktioniert nur in einem sicheren Kontext. Produktion ausschließlich über HTTPS.
