# FitmentScan – CLAUDE.md

> **Aktueller Projektname (vom Auftraggeber festgelegt):** FitmentScan  
> **Slogan:** Scan. Calculate. Fit.  
> **Produktuntertitel (Vorschlag):** 3D Wheel Fitment & Camber Analysis  
> **Projekt:** Camber and ET Check  
> **Dokument:** Entwicklungsbriefing und verbindliche Arbeitsanweisungen für Claude / Claude Code  
> **Status:** Konzept und technische Spezifikation, noch keine validierte Implementierung  
> **Plattformstrategie:** PWA zuerst; eigenständige native iPhone-App als gleichwertig vorbereitete Ausbauoption  
> **Zielsprache der Anwendung:** Deutsch zuerst, Englisch vorbereiten  
> **Stand:** 28. November 2026

---

## 1. Auftrag an Claude

Entwickle eine mobile-first Progressive Web App (PWA), die anhand eines automatisch geführten Live-Kamerascans die sichtbare Geometrie eines montierten Rads und seines Radhauses erfasst. Auf Basis dieser Geometrie sollen mögliche Felgen- und Reifenkombinationen, Einpresstiefen (ET), Distanzscheiben und Sturzänderungen berechnet und visualisiert werden.

Das zentrale Alleinstellungsmerkmal ist **nicht** ein klassischer ET-Rechner, sondern die Verbindung aus realem Fahrzeugscan, räumlicher Vermessung, nachvollziehbarer geometrischer Berechnung und geführter Simulation. Die Anwendung soll auch bei umgebauten, tiefergelegten Fahrzeugen funktionieren, ohne eine Fahrzeugdatenbank vorauszusetzen.

### Verbindliche Arbeitsweise

- Untersuche zuerst das vorhandene Repository, die Projektstruktur und bereits implementierte Funktionen. Falls noch keines existiert, lege eine schlanke Projektstruktur an.
- Erstelle zunächst einen technischen Machbarkeitsprototyp für die Measurement Engine. Vermeide umfangreiche UI-Entwicklung, solange die Messbarkeit nicht nachgewiesen ist.
- Arbeite inkrementell in kleinen, nachvollziehbaren Schritten mit automatisierten Tests. Dokumentiere Entscheidungen, Annahmen, offene Fragen und Messergebnisse.
- Prüfe externe Bibliotheken, Browserkompatibilität, Lizenzen und tatsächliche API-Verfügbarkeit anhand der offiziellen Dokumentation. Keine erfundenen Bibliotheken, Methoden, Browserfunktionen oder Messwerte.
- Trenne echte Messungen, abgeleitete Werte, Nutzereingaben und synthetische Demodaten konsequent. Niemals eine funktionierende automatische Vermessung vortäuschen.
- Nutze für ET, Sturz, Geometrie und Kollisionsberechnung deterministische Mathematik. KI dient zur visuellen Erkennung, nicht als Quelle scheinbar exakter Millimeterangaben.
- Keine kostenpflichtigen KI-APIs, kein zwingendes Backend, kein Upload von Fahrzeugbildern als Standard. Änderungen an dieser Vorgabe nur nach ausdrücklicher Freigabe.
- Die erste Version bleibt eine PWA für iOS Safari, installierte iOS-PWA und Android Chrome. Eine **echte, eigenständige iPhone-App** ist ausdrücklich als strategische Option offen zu halten, nicht lediglich ein WebView-Wrapper. Die PWA darf keine native Laufzeit voraussetzen.
- Entkopple ab dem ersten Commit Fachlogik, Scan-Datenformat, Plattformadapter und UI. Eine native Swift-/SwiftUI-Oberfläche und eine native Scan-Pipeline müssen später ohne Neuentwurf der fachlichen Geometrie, Datenmodelle und Tests möglich sein.
- Falls der PWA-Spike die Anforderungen nicht erreicht, evaluiere eine native iPhone-App frühzeitig als alternative oder parallele Produktlinie. Ein Wechsel der Entwicklungspriorität erfordert die Freigabe des Auftraggebers.
- Falls ein Ansatz scheitert, dokumentiere die Ursache, liefere einen transparenten Fallback und behaupte nicht, die Anforderung sei erfüllt.
- Führe vor Abschluss jedes Entwicklungsschritts Typecheck, Lint, Tests und Build aus. Aktualisiere die Projektdokumentation.

## 2. Produktvision und Zielgruppe

### Produktidentität und Namensentscheidung

Am 28. November 2026 hat der Auftraggeber ausdrücklich **FitmentScan** (Namensvorschlag Nr. 6) als aktuellen Projektnamen ausgewählt. Dieser Name gilt einheitlich für die PWA und eine mögliche eigenständige native iPhone-App. Die zuvor diskutierten Alternativen (FitmentLens, RimVector, FitmentMetric, FitmentTrace und CamberMetric) sind nicht weiterzuverfolgen, sofern der Auftraggeber keine erneute Namensentscheidung trifft.

| Eigenschaft | Festlegung bzw. Vorschlag | Status |
|---|---|---|
| Projekt- und Produktname | FitmentScan | Vom Auftraggeber festgelegt |
| Schreibweise | FitmentScan (CamelCase, ohne Leerzeichen) | Einheitlich verwenden |
| PWA-Anzeigename / Manifest `name` und `short_name` | FitmentScan | Vorgabe |
| Native iPhone-App / Anzeigename | FitmentScan | Vorgabe bei Umsetzung |
| GitHub-Repository | `FitmentScan` | Vorgesehener Name; Existenz und Eigentümer prüfen |
| Technischer Projekt-/Package-Slug | `fitmentscan` | Vorschlag, sofern nicht bereits anders eingerichtet |
| Hosting | Cloudflare Pages | Bevorzugt; noch keine Veröffentlichung |
| Subdomain | `fitmentscan.lichtblau.vip` | Vorschlag; DNS und Zugriff nicht bestätigt |
| iOS Bundle Identifier | `vip.lichtblau.fitmentscan` | Vorschlag; Verfügbarkeit im Apple-Developer-Konto prüfen |
| Slogan | Scan. Calculate. Fit. | Aktueller Branding-Entwurf |
| Englischer Produktuntertitel | 3D Wheel Fitment & Camber Analysis | Vorschlag |

**Verfügbarkeitsstatus:** Die öffentliche Namensvorrecherche vom 28. November 2026 ergab laut bisheriger Recherche keinen eindeutigen gleichnamigen App- oder Markenhinweis für FitmentScan. Die direkte Domainregister-Abfrage und vollständige offizielle Markenrecherche waren nicht möglich. Damit sind weder die Markenverfügbarkeit noch App-Store-Namensreservierung, Repository-Verfügbarkeit oder `.de`-/`.com`-Domainverfügbarkeit bestätigt. Vor einer öffentlichen kommerziellen Nutzung identische und ähnliche Marken in DPMAregister und TMview/EUIPO sowie relevante Apps und Domains prüfen (ICANN Lookup bzw. DENIC); eine öffentliche Suchanfrage ersetzt keine rechtliche Prüfung. Keine Domainregistrierung, Namensreservierung oder Veröffentlichung ohne Freigabe. Die lokale Entwicklung darf unter FitmentScan beginnen.

**Visuelle Richtung:** Logo, Splash und horizontales Logo wurden am 28. November 2026 vom Auftraggeber geliefert (`assets/brand/`); die App-Farben sind daran angeglichen: Hintergrund `#0c0e14`, Grün `#41f289` (ursprünglicher Konzeptentwurf: `#14181f` / `#4ade80`). Weiße konzentrische Felgen-/Radkonturen, grüne Scan-Ecken und Messlinie, optional grüner Schriftzug „Scan“ als Akzent. Das bisherige schematische Icon ist kein final freigegebenes Logo und keine bereits vorhandene Asset-Datei. Ein späteres Icon soll als eigenständiges, kontrastreiches Symbol ohne Kleinschrift auch in kleinen Größen funktionieren. PWA-Manifest-Icons einschließlich maskable Variante und native App-Icons getrennt nach den tatsächlich geltenden Plattformvorgaben erzeugen; keine zeitaufwendige Branding-Arbeit vor dem technischen Machbarkeitsnachweis. Logo, Farben und finale Markenassets bleiben abstimmungspflichtig.

### Zielgruppe und typische Fragen

Die Zielgruppe besteht aus Tuning- und Motorsport-Enthusiasten, Fahrern tiefergelegter Fahrzeuge, Felgenkäufern und Werkstätten. Typische Fragestellungen:

- Wie viel Platz habe ich außen tatsächlich noch?
- Welche minimale bzw. maximale ET kann ich bei einer bestimmten Felgenbreite fahren?
- Passt eine 10 × 20 ET25 statt meiner aktuellen 9 × 20 ET35?
- Wie viel zusätzlichen negativen Sturz würde ich theoretisch benötigen?
- Welche Spurplattenstärke ergibt bündiges Fitment?
- Wie verändern andere Reifenbreiten oder Felgendurchmesser das Ergebnis?
- Welche Bereiche sind nicht messbar, und wo ist eine mechanische Kontrollmessung erforderlich?

**Produktgrenze:** Eine statische optische Vermessung ist keine verbindliche Freigängigkeitsprüfung, keine fahrwerksseitige Einstellfreigabe und keine Aussage über Zulässigkeit, Betriebssicherheit oder TÜV-Abnahme. Die PWA darf nur das tatsächlich erfasste bzw. ausdrücklich modellierte Szenario bewerten.

## 3. Kernanforderung: Guided Live 3D Scan

Der gewünschte Hauptworkflow ist ein automatisch geführter Mehrperspektiven-Scan. Der Nutzer bewegt das Smartphone auf Anweisung um das Rad. Die App erkennt die relevanten Objekte und Messpunkte, beurteilt die Bildqualität, ermittelt die noch fehlenden Perspektiven und nimmt geeignete Frames automatisch auf. Kein manuelles Fotografieren als Normalfall.

Live bedeutet: Kamerabild, Erkennungs-Overlay, Scanführung und Qualitätsprüfung reagieren während der Bewegung. Vorläufige Maße dürfen live angezeigt werden, wenn bereits eine belastbare metrische Kalibrierung vorliegt; andernfalls nur Erkennungs- und Scanfortschritt. Die finale räumliche Optimierung darf nach dem Scan erfolgen.

### 3.1 Nutzerablauf

1. Fahrzeugprofil öffnen oder neues Fahrzeug anlegen. Hersteller, Modell und Achse sind optional bzw. dienen der Organisation, nicht der geometrischen Berechnung.
2. Fahrzeug steht unbewegt auf möglichst ebenem Untergrund; Kameraobjektiv sauber, ausreichend Licht, Räder zunächst geradeaus, normaler Beladungszustand. Hinweise zu sicherer Positionierung anzeigen.
3. Radposition wählen: vorne links, vorne rechts, hinten links, hinten rechts.
4. Aktuelle Felgenbreite, Nenndurchmesser, ET, Reifendimension, vorhandene Distanzscheibe und optional bekannten Sturz erfassen. Reifenbeschriftung bevorzugt per OCR erkennen; Nutzer bestätigt Werte. Fehlende Angaben gezielt nachfordern.
5. Live-Kamera starten; Rad im Suchrahmen erkennen, Entfernung und Ausrichtung visuell anleiten.
6. Kamera automatisch durch die benötigten Perspektiven führen; gute Keyframes ohne Auslöser erfassen.
7. Optionalen Zusatzscan anfordern, wenn die Kotflügelkante, der innere Bereich oder die Skalierung nicht ausreichend erfasst wurde.
8. Räumliche Rekonstruktion optimieren, relevante Konturen und Abstände berechnen, Qualität überprüfen.
9. Ergebnisse mit Quellen, Unsicherheitsintervallen und nicht erfassten Bereichen anzeigen. Bei unzureichender Qualität gezielte Wiederholung, Kalibrierungsmarker oder manuelle Eingabe anbieten.
10. Neue Radkombination eingeben oder gewünschtes Fitment definieren; live im geometrischen Modell simulieren.
11. Scan und Simulation lokal speichern, später vergleichen oder exportieren.

### 3.2 Scanpositionen und adaptive Führung

Die unten genannten Positionen beschreiben einen angestrebten Scanbogen; sie sind keine starr zu erreichenden Winkel. Fahrzeugteile, Umgebung und Boden begrenzen den Sichtbereich.

| Position | Relevante Informationen |
|---|---|
| Entlang der Karosserie von vorne | Seitlicher Reifenüberstand, äußere Kotflügelkante |
| Schräg vorne | Parallaxe, Reifenflanke, Karosserieform |
| Übergang zur Seitenansicht | Zuordnung von Merkmalen, räumliche Rekonstruktion |
| Seitlich auf das Rad | Radmittelpunkt, Felgenkontur, Raddurchmesser, Radhaushöhe |
| Schräg hinten | Weitere Parallaxe und Kontrollmessung |
| Entlang der Karosserie von hinten | Reifenüberstand, äußerer Abstand, Gegenprüfung |
| Zusatzscan von oben | Übergang Reifen/Kotflügel, sichtbare Radlaufkante |
| Zusatzscan bodennah oder aus dem Radhaus | Sichtbare Innenkonturen, sofern gefahrlos erreichbar |

Die App soll anhand von Tracking, Bildüberlappung, Parallaxe, Sichtbarkeit und Unsicherheit erkennen, welche Ansichten fehlen. Nicht ausschließlich einen Timer oder die Anzahl der Bilder als Fortschrittsanzeige verwenden.

Scanführung: Pfeile links/rechts/hoch/runter, „näher“, „weiter weg“, „langsamer bewegen“, „Rad vollständig im Bild behalten“, „mehr Licht“, „erneut aus dieser Richtung aufnehmen“. Optional dezente akustische oder haptische Rückmeldung (nur soweit Browser unterstützt). Unterbrochene Scans sollen fortsetzbar oder sauber verwerfbar sein.

**Sicherheit beim Scan:** Keine Anweisung, unter ein ungesichertes Fahrzeug zu kriechen, das Fahrzeug während eines Scans zu bewegen oder bei laufendem Betrieb in bewegliche Fahrzeugteile zu greifen. Verdeckte Komponenten bleiben als nicht erfasst markiert.

## 4. Automatisch zu erfassende Objekte und Maße

| Objekt / Messwert | Quelle / Voraussetzung |
|---|---|
| Radmittelpunkt und Radachse | Kontur-Fit und Mehransichten-Geometrie |
| Felgenhorn und sichtbare Felgenebene | Segmentierung, Ellipsen-/Kreis-Fit, räumliche Rekonstruktion |
| Reifenflanke und Reifenschulter | Segmentierung, Konturen aus mehreren Ansichten |
| Kotflügelkante und Radlauf | Segmentierung, 3D-Kontur; sichtbare Außenkante getrennt von innerer Lippe |
| Bodenebene | Visuelle Rekonstruktion und ggf. Bewegungssensoren als Plausibilitätsstütze |
| Sturz | Orientierung der Radebene gegenüber einer zuverlässigen Vertikalreferenz |
| Abstand Reifen/Felge zum Kotflügel | Metrisch skalierte 3D-Geometrie, getrennte Messpunkte und Vorzeichen |
| Radmitte–Kotflügel | Vertikaler Abstand im definierten Koordinatensystem |
| Tatsächliche Reifenbreite | Nur wenn beide relevanten Flanken bzw. Profilpunkte erfasst sind |
| Innerer Freigang | Nur sichtbare Hindernisse; sonst manuelle Messung oder unbekannt |
| Reifengröße | OCR auf der Seitenwand; Nutzerbestätigung |
| Felgenbreite, ET, Spurplatte | Normalerweise Nutzerangabe, optional bestätigte sichtbare Prägung |
| Dynamischer Freigang | Nicht aus einem einzelnen statischen Scan ableitbar |

Die App darf nicht aus einer auf der Reifenflanke gelesenen Nenngröße auf exakte reale Reifenbreite oder Außenkontur schließen. Reifenmodell, Messfelge, Luftdruck, Belastung und Fertigung beeinflussen die Form. Der sichtbare Außendurchmesser eines Felgenhorns ist nicht identisch mit dem nominellen Felgendurchmesser am Reifenwulstsitz. Ein bekannter Sturzwert aus einer Achsvermessung kann als Referenz eingegeben werden, ist aber keine automatisch ermittelte Messung.

## 5. Kalibrierung und Messunsicherheit

### 5.1 Drei Scanmodi

| Modus | Prinzip | Einschränkung |
|---|---|---|
| Auto Scan (Standard) | Markerlose Rekonstruktion, Skalierung anhand einer bekannten, geometrisch passenden Referenz; bestätigte Rad-/Reifendaten als Prior | Nominalmaße allein sind keine präzise metrische Kalibrierung. Bei fehlender belastbarer Referenz nur relative Geometrie oder klar gekennzeichnete Schätzung. |
| Precision Scan | Optionaler gedruckter ArUco-/AprilTag- oder Mehrpunkt-Referenzmarker mit bekanntem tatsächlichem Maß | Marker muss korrekt erkannt, starr positioniert und über die Rekonstruktion verbunden sein. Druckmaß kontrollieren. |
| Pro Scan (optional, auch früh evaluierbar) | Eigenständige native iPhone-App oder Hybrid-App mit nativer Scan-Pipeline; AR-Tracking und ggf. Tiefensensor | Kein zwingender Bestandteil der PWA; auch Geräte ohne LiDAR unterstützen, Sensorverfügbarkeit und Genauigkeit geräteabhängig. |

Der Standardmodus soll ohne zusätzliches Zubehör auskommen, sofern eine ausreichend genaue Referenz vorhanden ist. Eine aufgeschlüsselte Unsicherheit ist wichtiger als ein erzwungenes Ergebnis. Optional kann der Nutzer ein real gemessenes Maß, beispielsweise den tatsächlichen Außendurchmesser des sichtbaren Felgenhorns, als Skalierungsreferenz eingeben.

Eine monokulare Mehrbildrekonstruktion liefert ohne bekannte metrische Referenz zunächst nur Geometrie bis auf einen unbekannten Maßstab. Markerfreie metrische Genauigkeit ist daher eine zu testende Hypothese, keine garantierte Funktion. Eine Homographie allein kann keine räumlichen Tiefenunterschiede zwischen Rad und Kotflügel korrekt vermessen.

### 5.2 Kamerakalibrierung und Qualitätsprüfung

- Kamera-Intrinsik (Brennweite in Pixeln, Hauptpunkt, Linsenverzeichnung) bestimmen bzw. mit dokumentierter Unsicherheit schätzen; keine Annahme eines pauschalen Sichtwinkels als exakte Kalibrierung.
- Eine feste Kamera und Zoomstufe während des Scans bevorzugen; wechselnde Objektive, Fokus-/Zoomänderungen und elektronische Stabilisierung als mögliche Fehlerquellen behandeln.
- Bildschärfe, Über-/Unterbelichtung, Bewegung, Überlappung, Anzahl/Verteilung stabiler Merkmale, Parallaxe, Reprojektionsfehler und Mehransichten-Konsistenz prüfen.
- Glänzende Karosserie, polierte Felgen, schwarze Reifen, wiederkehrende Speichen und Schatten gesondert testen: Reflexionen und symmetrische Merkmale können falsche Korrespondenzen erzeugen.
- Eine absolute Vertikalreferenz (Bodenebene oder validierte Gravitätsrichtung) und die Fahrzeugquerrichtung sind zur Sturzberechnung nötig. Handy-Neigung oder eine einzelne Ellipse allein genügen nicht.
- Messpunkte mit Unsicherheit, Sichtbarkeit, Kalibrierungsstatus, Herkunft und Anzahl stützender Ansichten speichern. Reprojektionsfehler allein beweist keine metrische Genauigkeit.
- Unsicherheiten über Maßstab, Kamerapose und Konturgrenzen propagieren (z. B. Sensitivitätsanalyse oder Monte-Carlo-Verfahren, nach Validierung). Keine statistisch unbegründeten Prozentwerte.
- Bei fehlender Evidenz keine positive Fitment-Aussage treffen; gezielt neu scannen oder manuell messen.

### 5.3 Entwicklungsziele, keine zugesagten Produkteigenschaften

| Messgröße | Ambitioniertes Ziel |
|---|---|
| Relevante statische Abstandsmessung | Fehler möglichst ≤ 2 mm gegenüber unabhängiger Referenz |
| Sturzwinkel | Fehler möglichst ≤ 0,2° |
| Wiederholbarkeit der Abstandsmessung | Streuung möglichst unter 2 mm; Metrik im Testplan definieren |
| Geführte Erfassung | Möglichst unter 60 Sekunden; Nachverarbeitung gesondert messen |

Die Ziele gelten nur für definierte Testbedingungen und müssen auf realen Geräten nachgewiesen werden. Markerlose und markerbasierte Ergebnisse separat auswerten. Bis dahin mit realistischen Unsicherheiten, nicht mit suggerierter Nachkommastellenpräzision, ausgeben.

## 6. Geometrisches Modell statt fotorealistischer 3D-Kopie

Ziel ist ein hybrides Modell: sparse oder lokal verdichtete Punktwolke für Kameraposen und Radhauskonturen, kombiniert mit parametrischen Rad-/Reifenflächen. Ein vollständiges fotorealistisches Fahrzeugmesh ist weder für den MVP noch für die ET-Berechnung erforderlich.

Erfassen bzw. modellieren:

- Radmittelpunkt, Radebene, Naben-/Anlageebene soweit bekannt oder aus bestätigten Felgendaten abgeleitet.
- Reifenaußenkontur, Felgenhorn, Radlaufkante, sichtbare Innenlippe.
- Lokale Hindernisflächen, z. B. sichtbares Federbein, Innenradhausschale, Karosserieabschnitte.
- Vertikale und fahrzeugbezogene Referenzachsen; dokumentierter Ursprung.
- Sichtbarkeitsmaske mit explizit unbekannten Bereichen. Keine fiktive Vervollständigung verdeckter Geometrie.

Die Simulation soll später als drehbare 3D-Ansicht und Querschnitt angezeigt werden. Eine Live-Überlagerung im Kamerabild ist eine weitere Ausbaustufe, die eine kontinuierlich ausreichend stabile Kamerapose voraussetzt.

## 7. Fitment Engine: verbindliche mathematische Grundlagen

### 7.1 Konventionen

Intern alle Längen in mm, Winkel eindeutig in Grad an der Schnittstelle und Radiant in trigonometrischen Funktionen. `x` zeigt lokal je Rad nach außen, `z` nach oben, `y` entlang des Fahrzeugs. Negativer Sturz bedeutet, dass die Radoberseite nach innen geneigt ist. Links und rechts entsprechend spiegeln; kein Vorzeichenwechsel in der Benutzereingabe.

- `W = Felgenbreite_in_Zoll × 25.4`: nominelle Maulweite, **nicht** gesamte Außenbreite inkl. Hörner.
- `E = ET_mm − Spurplatte_mm`: effektive ET pro Rad.
- Größere positive ET verschiebt bei unveränderter Breite das Rad nach innen.
- Distanzscheiben verringern die effektive ET um ihre Dicke pro Rad.
- Referenzkonfiguration `0`, Zielkonfiguration `1`. Die bekannte statische Radposition ist die Ausgangslage.

### 7.2 Klassischer ET-Vergleich (gleicher Sturz und vereinfachte Felgengeometrie)

```text
halfDeltaWidth = (W1 - W0) / 2
deltaEffectiveET = E1 - E0
outerChange = halfDeltaWidth - deltaEffectiveET
innerChange = halfDeltaWidth + deltaEffectiveET
outerRemaining = outerClearance0 - outerChange
innerRemaining = innerClearance0 - innerChange
```

Positives `outerChange` bedeutet mehr Überstand nach außen; positives `innerChange` bedeutet mehr Platzbedarf innen. Diese Berechnung bezieht sich auf nominelle Felgenbreite. Reale Felgenhörner, Reifenformen und Bremsenkontur separat berücksichtigen. Bei einer Änderung des Sturzes oder Durchmessers reicht diese vereinfachte Rechnung nicht aus.

### 7.3 Rechnerisch möglicher ET-Bereich

Für gleiche Sturzlage, gleiche relevante Messhöhe und idealisierte Felgenbreitenänderung:

```text
Emin = E0 + halfDeltaWidth - outerClearance0 + reserveOuter
Emax = E0 - halfDeltaWidth + innerClearance0 - reserveInner
ETmin = Emin + targetSpacer
ETmax = Emax + targetSpacer
```

- Wenn `Emin > Emax`: kein gemeinsamer statischer Bereich im Modell.
- Für ganzzahlige ET-Empfehlungen die untere Grenze aufrunden und die obere abrunden.
- Unsicherheit konservativ behandeln: z. B. untere belastbare Abstandsschätzung statt bloßem Mittelwert verwenden.
- Wenn Innenabstand unbekannt ist, nur eine äußerlich begründete ET-Untergrenze ausgeben, keinen vollständigen ET-Bereich behaupten.
- Bei mehreren Messstellen alle zulässigen Teilintervalle schneiden; getrennte Felgen- und Reifenhüllen verwenden.
- Reserve (z. B. 5 mm als UI-Beispiel) ist frei wählbare statische Zielgröße, keine allgemeingültige Sicherheitsanforderung.

### 7.4 Vereinfachte Sturzberechnung

Für eine idealisierte Radebene an einer festen Höhe `h` über dem angenommenen Drehpunkt:

```text
deltaXAtHeight = h * (tan(camber1) - tan(camber0))
camber1 = atan(tan(camber0) - requiredInwardShift / h)
```

`camber0` und `camber1` in Radiant; `h` in mm, `requiredInwardShift > 0` für benötigte Verschiebung nach innen. Dieser Ansatz beschreibt die Ebene bzw. einen Messpunkt auf einer definierten Höhe, nicht die tatsächliche 3D-Reifenoberfläche oder Fahrwerkskinematik. Für `h <= 0` ist diese Optimierung am oberen Messpunkt nicht anwendbar; keine willkürliche Zahl ausgeben.

Beispiel: 10 mm nach innen bei `h = 300 mm`, Ausgangssturz −1,5°, ergibt idealisiert ungefähr −3,41° Gesamtsturz, also rund −1,91° Änderung. Zeige immer Gesamtsturz und zusätzliche Änderung getrennt. Sturz verschiebt auch untere und innere Teile des Rades; deren Freigang muss neu geprüft werden.

### 7.5 3D-Transformation für das erweiterte Modell

Nutze eine echte starre Rotation der Zielradgeometrie um einen ausdrücklich definierten Pivot (zunächst hypothetische Radmitte bzw. dokumentiertes Modell). Für Punkte im lokalen x/z-Schnitt:

```text
x' = px + (x - px) * cos(deltaCamber) + (z - pz) * sin(deltaCamber)
z' = pz - (x - px) * sin(deltaCamber) + (z - pz) * cos(deltaCamber)
```

`px, pz` sind Pivot-Koordinaten. Negativer Winkel verschiebt obere Punkte nach innen. Baue die neue Rad-/Reifenhülle mit ihren Abmessungen und Anlagebezug auf, dann transformiere sie ins Fahrzeugkoordinatensystem. Bei ET-Änderung ist die Verschiebung entlang der Raddrehachse anzuwenden, nicht ungeprüft entlang einer horizontalen Weltachse. Definiere die Reihenfolge der Transformationen und teste sie.

Die Fahrwerkskinematik kann reale Verschiebungen der Radmitte und Änderungen von Spur, Nachlauf und Sturz verursachen. Solange diese nicht gemessen bzw. eingegeben sind, sind sämtliche Sturzsimulationen hypothetisch. Keine automatische Aussage, dass ein benötigter Winkel mechanisch einstellbar ist.

### 7.6 Reifenmodell

```text
nominalSidewallHeight = sectionWidth * aspectRatio / 100
nominalTireDiameter = rimDiameterInch * 25.4 + 2 * nominalSidewallHeight
nominalCircumference = PI * nominalTireDiameter
```

Das ist eine nominale Näherung, kein realer Abrollumfang oder gemessener Durchmesser unter Last. Für die geometrische Reifenhülle gemessene Referenzkontur bevorzugen; bei neuen Reifen Herstellerdaten (Messfelge, freigegebene Felgenbreiten, reale Abmessungen) nutzen, falls verfügbar und korrekt belegt. Tire Stretch nur als modellabhängige Vorschau, nicht als Freigabe einer Reifen-/Felgenkombination.

### 7.7 Kollisionsbewertung und Reverse Fitment

- Abstand zwischen transformierter Rad-/Reifenhülle und erfassten Hindernissen berechnen; mehrere Höhen, Längspositionen und Konturen berücksichtigen.
- Außenüberstand gegen definierte Kotflügelreferenz getrennt von tatsächlichen Materialüberschneidungen behandeln.
- Ausgeben: äußerer Abstand, innerer Abstand (wenn bekannt), kritischer Messpunkt, minimale erfasste Reserve, notwendige zusätzliche Sturzänderung und möglicher ET-Bereich.
- Reverse Fitment: bei Zielabstand, erlaubten Felgenbreiten, ET-/Sturz-/Spurplatten-Grenzen Kandidaten erzeugen und anhand sichtbarer Geometrie bewerten. Minimal notwendige Sturzänderung bevorzugen, wenn der Nutzer das als Optimierungsziel setzt.
- Kollisionsstatus: `collision_detected`, `near_limit`, `no_collision_in_observed_geometry`, `uncertain`, `not_observed`. Unbekannt niemals als sicher werten. Keine unqualifizierte Anzeige „passt sicher“.
- Keine Aussage über Bremssattelfreigang aus ET und Felgenbreite allein. Speichen- und Felgenbettgeometrie wäre separat erforderlich.

## 8. Benutzeroberfläche und Produktdesign

Mobile-first, einhändig bedienbar, technisch und übersichtlich, optional dunkles Design. Große Interaktionsflächen, klare Schrift und verständliche Einheiten. Farbe nie als einziges Statusmerkmal.

### Hauptscreens

| Screen | Inhalte |
|---|---|
| Start / Garage | Fahrzeug wählen, neuen Scan starten, gespeicherte Messungen |
| Radkonfiguration | Achse, Felgen-/Reifendaten, OCR, manuelle Ergänzung |
| Live Scan | Vollflächiges Kamerabild, Konturen, Suchrahmen, Pfeile, Fortschritt, Qualitätsstatus |
| Scan Review | Vollständigkeit, metrischer Maßstab, Wiederholungsaufforderung, fehlende Bereiche |
| Ergebnis | Sturz, Außen-/Innenabstand, Radmitte–Kotflügel, Quellen und Unsicherheit |
| Simulation | Regler für ET, Felgenbreite, Durchmesser, Reifen, Sturz, Spurplatten; Vergleich aktuell/neu |
| 3D / Querschnitt | Drehbares Modell, Schnittansicht, kritische Stellen und sichtbare/unbekannte Flächen |
| Reverse Fitment | Zielabstand und Grenzen wählen; geeignete rechnerische Kombinationen |
| Einstellungen | Einheiten, Modus, Datenschutz, Speicherverwaltung, optional Diagnoseexport |

Live-Overlay: Reifen grün, Felge blau, Kotflügel orange, Radmittelpunkt kontrastreich; unsichere Konturen gestrichelt. Statusliste für Radmittelpunkt, Felgenkontur, Reifenflanke, Kotflügelkante, Sturz, Innenbereich und Kalibrierung. Bei rein visueller Erkennung noch keine metrische Zahl anzeigen.

### Fitment-Profile

- **OEM / Daily:** Nutzerdefinierte konservative statische Zielreserve.
- **Flush:** Möglichst bündig mit gewählter Kotflügelreferenz.
- **Aggressive / Stance:** Hypothetische Simulation geringer Reserve und stärkeren Sturzes; Überschneidungen und Unbekannte bleiben sichtbar.
- **Custom:** Freie Zielparameter.

Profile sind keine Sicherheits-, Zulassungs- oder TÜV-Bewertungen.

## 9. Technische Architektur

### 9.1 Vorgeschlagener Stack

| Bereich | Vorschlag |
|---|---|
| UI | React + TypeScript (strict), Vite |
| PWA | Vite-PWA-Integration / Service Worker, Manifest, HTTPS |
| Kamera | `navigator.mediaDevices.getUserMedia`, Videoelement, Canvas |
| Bildverarbeitung | OpenCV.js bzw. gezielter WASM-Build; verfügbare Module vorab prüfen |
| KI-Inferenz | ONNX Runtime Web oder geeignete Alternative, lokale Modelle; WebGPU optional, WASM-Fallback |
| OCR | Lokale OCR, z. B. Tesseract.js als zu evaluierender Kandidat |
| Rekonstruktion | Eigener modulbasierter Prototyp mit Feature Tracking, SfM, Triangulation; ggf. WASM-Module |
| 3D-Ansicht | Three.js, optional React Three Fiber nach Bedarf |
| Persistenz | IndexedDB, z. B. Dexie; Schema-Migrationen |
| Rechenintensive Tasks | Web Worker, WASM, begrenzte Warteschlangen, progressive Verarbeitung |
| Tests | Vitest, Playwright, zusätzliche Gerätetests auf echten iPhones und Android-Geräten |
| Hosting | Statisches Hosting, vorzugsweise Cloudflare Pages; keine zwingende Cloud-Rechenleistung |
| Native iPhone-App (Option) | Swift / SwiftUI, ARKit, AVFoundation, Vision/Core ML, optional Metal/Accelerate; tatsächliche APIs und Geräteunterstützung verifizieren |
| Hybrid-App (Alternative) | Capacitor mit gezielten nativen Swift-Modulen; nicht mit vollständig nativer App gleichsetzen |

Die Bibliotheken sind Architekturvorschläge, nicht bereits auf diesem Projekt getestete Abhängigkeiten. Versionen erst nach Prüfung festlegen und im Lockfile fixieren. iOS-PWA darf nicht von WebXR oder direktem ARKit-/LiDAR-Zugriff abhängig sein. Motion-Sensoren nur per Capability Detection und nach erforderlicher Berechtigung nutzen; sie ersetzen keine validierte Kamerapose. Ein WebGPU-fähiger Browser garantiert weder Modellkompatibilität noch ausreichende Performance.

### 9.2 Module und Datenfluss

```text
Camera Engine -> Quality Gate -> Detection Engine
       |                             |
       +---- Keyframe Capture -------+
                       |
                Spatial Tracking
                       |
                 Reconstruction
                       |
               Calibration / Scale
                       |
               Measurement Engine
                       |
                 Fitment Engine
                       |
               2D / 3D / Results UI
                       |
                   Local Storage
```

- **Camera Engine:** Berechtigungen, Video-Lifecycle, Kamerawechsel, Frame-Extraktion, Fehlerbehandlung.
- **Quality Gate:** Schärfe, Belichtung, Bildüberlappung, Sichtbarkeit, Stabilität, Kandidaten für Keyframes.
- **Detection Engine:** Segmentierung und Landmarken für Rad/Reifen/Kotflügel; OCR separat. Konturen und Konfidenzen liefern, keine metrische Messung erfinden.
- **Spatial Tracking:** Merkmale verfolgen, relative Posen schätzen, Ausreißer erkennen, Scanabdeckung bestimmen.
- **Reconstruction:** Mehransichten-Geometrie, robuste Triangulation, Pose-/Punktoptimierung (Bundle Adjustment), relevante Konturen und sichtbare Flächen rekonstruieren.
- **Calibration:** Intrinsik, Verzeichnung, metrische Referenz, Koordinatenrahmen, Maßstabsprüfung.
- **Measurement Engine:** Metrische Maße und Winkel aus validierten Geometrien, Unsicherheit und Messquellen.
- **Fitment Engine:** Reine, testbare TypeScript-Funktionen; keine Abhängigkeit von Kamera, React oder KI.
- **Visualization:** 2D-/3D-Geometrie und Kameraoverlay auf Basis echter Modell-/Messdaten.
- **Storage:** Versionierte lokale Persistenz, Lösch- und Exportfunktionen.

### 9.3 Strategie zur räumlichen Rekonstruktion

1. Gute Keyframes mit gemeinsamer Bildüberlappung auswählen. Reine Kamerarotation ist für Tiefentriangulation nicht ausreichend; tatsächliche Translation/Parallaxe erforderlich.
2. Stabile Merkmale (z. B. ORB, KLT oder andere geeignete Verfahren) erkennen und über Frames zuordnen. Wiederkehrende Speichen und bewegte Reflexionen filtern.
3. Bei geeigneter Kalibrierung relative Pose aus Mehransichten-Geometrie schätzen, Ausreißer robust verwerfen und Punkte triangulieren.
4. Weitere Keyframes über 2D/3D-Zuordnungen integrieren und die Rekonstruktion optimieren. Pose- und Geometriedrift prüfen.
5. Metrisch skalieren, Boden-/Fahrzeugkoordinaten herstellen, semantisch relevante Konturen konsistent zusammenführen.
6. Abstände und Sturz aus räumlich validierten Punkten/Flächen bestimmen. Verdeckte oder instabile Daten markieren und Nachscan anfordern.

Die Kamera muss nicht während jedes Frames ein komplettes 3D-Modell erstellen. Live-Tracking und vorläufige Konturerkennung von abschließender Rekonstruktion entkoppeln. Für flüssige UI Frames adaptiv reduzieren, begrenzte Keyframe-Anzahl, auflösungsabhängige Inferenz, Abbruch/Timeout und Speicherbudget implementieren. Der genaue Algorithmus und die Zahl der Keyframes ergeben sich aus dem technischen Spike.

### 9.4 KI-Modelle und Trainingsdaten

Zuerst prüfen, ob generische Segmentierungs-/Erkennungsmodelle für sichtbare Radhausmerkmale tatsächlich ausreichen. Für den Spike klassische CV-Verfahren und manuell markierte Kontrollpunkte als Referenz verwenden. Falls erforderlich ein kleines spezialisiertes Segmentierungs-/Landmarkenmodell trainieren oder feinabstimmen.

Zielklassen: Reifen, Reifenflanke/-schulter, Felge, Felgenhorn, Radmittelpunkt, Kotflügel/Radlauf, sichtbare Innenlippe, Boden, sichtbare Hindernisse. OCR-Beschriftung separat.

Trainings-/Testdaten müssen verschiedene Fahrzeuge, Farben, Felgendesigns, Lichtverhältnisse, Sturzwerte und Perspektiven abdecken. Datensplits nach Fahrzeug/Scan-Session statt zufällig nach Einzelbild, um Leakage zu vermeiden. Daten- und Modelllizenzen dokumentieren; keine heimlichen Uploads. Modellkonfidenz ist kein Nachweis geometrischer Messgenauigkeit.

### 9.5 Native iPhone-App – verbindlich offenzuhaltender Entwicklungspfad

**Produktentscheidung:** PWA bleibt zunächst der Startpunkt. Eine vollständig native iPhone-App darf später zusätzlich zur PWA oder als primäre Scan-Anwendung umgesetzt werden, wenn sie einen nachgewiesenen Vorteil bei Messgenauigkeit, Tracking, Laufzeit oder Nutzerführung bietet. Eine native App ist keine bloße Verpackung der Website. SwiftUI als native UI und eine native Kamerapipeline sind ausdrücklich zulässig. Keine Entscheidung für Capacitor als unumkehrbare Architektur treffen.

| Ansatz | Einsatzbereich | Abwägung |
|---|---|---|
| PWA | Plattformübergreifender Einstieg, Rechner, geführter Kamerascan | Keine direkte ARKit-Schnittstelle; browserabhängige Ressourcen und Kamerakalibrierung |
| Capacitor + native Plugins | Gemeinsame Web-UI, native Scanansicht oder Messadapter | Brückenaufwand und WebView-Limits; native Frames nicht einzeln über JS-Bridge kopieren |
| Eigenständige SwiftUI-App | Vollständig native iPhone-Erfahrung, ARKit-Tracking und optional LiDAR | Separate UI, Xcode/macOS und zusätzliche native Tests erforderlich |

#### 9.5.1 Native Sensor- und Scan-Pipeline

- ARKit: Welttracking, metrische Kameraposen, Kameraintrinsik und Trackingqualität auswerten. Gemeinsamen Koordinatenrahmen mit Gravitation, Boden und Radgeometrie validieren; ARKit-Tracking allein ist kein Nachweis millimetergenauer Messung.
- Auf kompatiblen iPhones mit LiDAR: `sceneDepth` / `smoothedSceneDepth` und zugehörige Konfidenzdaten evaluieren; optionale Szenenrekonstruktion nur bei tatsächlicher Unterstützung. RGB-Tiefenregistrierung, Zeitstempel, Verdeckungen, Reichweite, Reflexionen und Sensorauflösung prüfen. Tiefendaten nicht blind als exakte Radhauskontur übernehmen.
- Auf iPhones ohne LiDAR: ARKit-Welttracking plus RGB-Mehransichten-Triangulation und optionaler Referenzmarker. Keine künstliche LiDAR-Pflicht für die native App; bei fehlender Trackingfähigkeit kontrolliert auf Foto-/Markerworkflow zurückfallen.
- AVFoundation für geeignete Kamera- bzw. OCR-Aufgaben evaluieren; bei laufendem ARKit-Scan bevorzugt dessen synchronisierte Frames verwenden. Keine parallelen Kamerasitzungen voraussetzen. Kameramodus, Objektiv, Intrinsik und Frame-Orientierung dokumentieren.
- Vision/Core ML für lokale Segmentierung, Landmarken und OCR evaluieren. Metal, Accelerate oder native CV-Bibliotheken nur bei nachgewiesenem Bedarf einsetzen. Modellkonvertierung, Operator-Kompatibilität, Genauigkeit und Lizenz getrennt validieren.
- Live-Overlay, adaptive Scanführung, haptische Rückmeldungen und automatische Keyframe-Aufnahme auch nativ anbieten. Rechenintensive Verarbeitung außerhalb des UI-Threads; Speicher- und Thermikgrenzen realer Geräte testen.
- Optional RealityKit oder andere geeignete native Rendering-Technik für 3D-Ansicht und AR-Overlay prüfen. Für die geometrische Auswertung bleibt das parametrische Modell maßgeblich.
- Keine Annahme, dass LiDAR ±2 mm oder ARKit ±0,2° zuverlässig erreicht. Sensorfusion mit RGB, Referenzmaßen und Qualitätsbewertung erproben; alle Genauigkeitsziele unabhängig nachmessen. Verdeckte Bereiche bleiben unbekannt.

#### 9.5.2 Gemeinsame Fachlogik und plattformneutrale Verträge

Die TypeScript-Fitment-Engine bleibt zunächst Referenzimplementierung. Eine SwiftUI-App kann TypeScript nicht ohne zusätzliche Laufzeit direkt importieren. Claude soll daher bei einer nativen Umsetzung bewusst zwischen einem getesteten Swift-Port und einem gemeinsam nutzbaren portablen Kern (z. B. Rust mit WASM/FFI, nur bei gerechtfertigtem Aufwand) entscheiden. Keine zweite abweichende Berechnungslogik ohne Paritätstests; kein vorsorglicher Rewrite des MVP.

- Versionierte JSON-Schemas bzw. sprachneutrale Verträge für `WheelSpec`, `ScanSession`, `Measurement`, `ObservedSurface`, `FitmentScenario` und `CollisionResult` pflegen. Dieselben Fixture-Dateien und erwarteten Ergebnisse für TypeScript und Swift verwenden.
- Einheiten (mm, Grad), Achsen, Vorzeichen, Spiegelung links/rechts, Pose-Konvention, Transformationsrichtung, Zeitstempel und Unsicherheit exakt spezifizieren. Native ARKit-Meter explizit in mm umrechnen; native Matrizen nicht ungeprüft als Web-Koordinaten interpretieren.
- Scan-Provider-Vertrag definieren: Fähigkeiten abfragen, Sitzung starten/stoppen, Fortschritt und Trackingqualität liefern, Keyframes/Pose/Tiefendaten optional bereitstellen, Messmodell mit Quellen und Unsicherheit exportieren. Web-Provider und native Provider dürfen intern unterschiedliche Algorithmen nutzen. Große Frame-/Depth-Puffer auf der jeweiligen Plattform halten.
- UI, Berechnung, Speicherung und Hardwarezugriff unabhängig halten. IndexedDB bleibt Web-Adapter; native Persistenz z. B. SwiftData, SQLite oder Dateien nach Evaluation. Plattformübergreifender Import/Export mit versioniertem JSON und optionalen Geometrieartefakten; kein Cloudkonto notwendig.
- Native Gerätefähigkeiten als getrennte Capability-Merkmale modellieren (Tracking, Tiefendaten, Kalibrierung, OCR). Geräteklassifizierung nicht allein anhand des Modellnamens. Fehlende Fähigkeiten oder Trackingverlust müssen zu transparenten Einschränkungen führen, nicht zu erfundenen Ergebnissen.
- Gemeinsame fachliche Tests und Messprotokolle, separate Plattformtests. Kein monolithischer UI- oder Browser-API-Import in `domain/`.

#### 9.5.3 Entwicklung, Verteilung und Entscheidungsgate

- Phase 0: Verträge und Fixtures jetzt definieren; noch kein vollständiges Xcode-Projekt erforderlich. Falls der PWA-Spike an Tracking, Skalierung oder Performance scheitert, einen kleinen nativen SwiftUI-/ARKit-Spike frühzeitig vorschlagen, nicht erst nach Fertigstellung aller PWA-Funktionen.
- Native Spike: reale Kameraposen erfassen, RGB- und optional Tiefendaten rekonstruieren, dieselben zwei Zielgrößen (Außenabstand und Sturz) an derselben unabhängigen Referenzgeometrie messen. Vergleich PWA vs. native RGB vs. native RGB+LiDAR, jeweils Fehlerverteilung, Ausfallquote, Scanzeit, Wiederholbarkeit und Geräteabdeckung dokumentieren.
- Für native Implementierung Xcode auf macOS und reale iPhones einplanen; Simulator nur für UI und geeignete Tests. Falls kein Mac oder reales Testgerät verfügbar ist, als Blocker ausweisen und keine erfolgreiche Gerätevalidierung behaupten.
- Für private Tests Xcode-Signierung/Installation evaluieren; für breitere Beta-Tests TestFlight und für eine spätere Veröffentlichung App Store als Optionen vorsehen. Apple-Developer-Mitgliedschaft, Signierung, Berechtigungsbeschreibungen, Datenschutzangaben und aktuelle Verteilungsvoraussetzungen vor Nutzung prüfen. Keine Registrierung, Gebühren, Veröffentlichung oder Kontoeinrichtung ohne Freigabe.
- Keine kostenpflichtigen KI-APIs und keine zwingende Cloud-Verarbeitung auch nativ. Die mögliche Apple-Developer-Mitgliedschaft ist von laufenden KI-Kosten zu unterscheiden.
- Entscheidung anhand dokumentierter Messdaten: PWA allein, PWA plus native Pro-App, Hybrid-App oder native App als primärer Scanner mit PWA als Rechner. Nutzerfreigabe einholen, bevor die ursprüngliche PWA-Priorität geändert wird.

## 10. Repository-Struktur (Vorschlag)

```text
CLAUDE.md
README.md
package.json
src/
  app/                 # Routing, App-Shell, Screens
  components/          # Gemeinsame UI
  domain/
    fitment/           # ET, Spurplatten, Reifen, Sturz, Optimierung
    geometry/          # Vektoren, Ebenen, Transformationen, Abstände
    measurement/       # Metrik, Unsicherheit, Kalibrierung, Status
  features/
    camera/
    scan/
    detection/
    tracking/
    reconstruction/
    simulation/
    garage/
    export/
  workers/             # Inferenz und Bildverarbeitung
  storage/             # IndexedDB und Migrationen
  platform/            # Plattformverträge, Browseradapter, native Provider-Schnittstelle
  i18n/
  types/
public/
  models/              # Nur lizenzierte, versionierte Modellartefakte
  icons/
tests/
  unit/
  integration/
  e2e/
  fixtures/            # Synthetische und freigegebene Testdaten
  device/              # Testprotokolle realer Geräte
scripts/
contracts/             # Versionierte plattformneutrale Datenschemas und Konventionen
# Optional nach Freigabe: ios/ (SwiftUI, native Scan-Pipeline, XCTest)
docs/
  architecture.md
  decisions/
  measurement-validation.md
  limitations.md
  native-ios.md        # Optionen, Sensorfähigkeiten, Vergleichstest und Entscheidung
```

Struktur pragmatisch an den tatsächlichen Projektstand anpassen. Keine leeren Module nur zur Erfüllung der Verzeichnisliste.

## 11. Datenmodell und Schnittstellen

TypeScript-Typen als Ausgangspunkt; Schema versionieren. `null` bedeutet unbekannt, niemals `0` als Ersatzwert.

```ts
type WheelPosition = 'FL' | 'FR' | 'RL' | 'RR';
type ScanMode = 'auto' | 'precision' | 'native';
type Source = 'measured' | 'derived' | 'user_input' | 'nominal' | 'synthetic';
type MeasureStatus = 'valid' | 'estimated' | 'uncertain' | 'not_observed' | 'invalid';

interface Measurement {
  value: number | null;
  unit: 'mm' | 'deg' | 'px';
  source: Source;
  status: MeasureStatus;
  uncertainty: { lower: number; upper: number; method: string } | null;
  calibrationId?: string;
  evidenceIds: string[];
  notes?: string;
}

interface WheelSpec {
  widthInch: number | null;
  diameterInch: number | null;
  offsetMm: number | null;
  spacerMm: number | null;
  tireWidthMm: number | null;
  tireAspectRatio: number | null;
  tireRimDiameterInch: number | null;
  tireModel?: string;
}

interface VehicleProfile {
  id: string;
  label: string;
  make?: string;
  model?: string;
  year?: number;
  suspensionNotes?: string;
}

interface Calibration {
  id: string;
  method: 'none' | 'known_dimension' | 'marker' | 'native';
  scaleMmPerUnit: number | null;
  verified: boolean;
  referenceDescription: string;
  uncertaintyMm?: number;
}

interface ScanSession {
  id: string;
  vehicleId: string;
  wheelPosition: WheelPosition;
  createdAt: string;
  schemaVersion: number;
  mode: ScanMode;
  platform?: 'web' | 'ios_native' | 'ios_hybrid' | 'android_native';
  providerVersion?: string;
  capabilities?: { worldTracking: boolean; depth: boolean; calibratedIntrinsics: boolean };
  baseline: WheelSpec;
  calibration: Calibration | null;
  measurements: Record<string, Measurement>;
  keyframeIds: string[];
  geometryId?: string;
  coverage: { observedRegionIds: string[]; unknownRegionIds: string[] };
  state: 'setup' | 'scanning' | 'processing' | 'review' | 'complete' | 'failed';
}
```

Weitere Typen bei Implementierung: Keyframe (Intrinsik, Pose, Framequalität), Landmark, ObservedSurface, WheelEnvelope, FitmentScenario, CollisionResult, FitmentReport. Jedes Ergebnis muss auf zugrunde liegende Messungen und die Engine-Version zurückführbar sein. Manuelle Korrekturen dürfen automatische Messwerte nicht spurlos überschreiben.

## 12. Entwicklungsfahrplan und Abnahmekriterien

### Phase 0 – Technischer Spike (höchste Priorität)

- [ ] Repository und Browserfähigkeiten prüfen; Architekturentscheidungen dokumentieren. Plattformneutrale Scan-Verträge, native iOS-Option und gemeinsame Test-Fixtures von Beginn an festlegen.
- [ ] Minimal-PWA mit Live-Kamera auf iOS Safari und Android Chrome erstellen.
- [ ] Automatische Keyframe-Aufnahme, Framequalität und einfache Scanführung.
- [ ] Einfache definierte Testgeometrie mit bekannten Abständen und Winkeln aufbauen.
- [ ] Kamerakalibrierung, Marker-basierte Referenz und markerlose Variante separat erproben.
- [ ] Zwei räumliche Zielgrößen messen: seitlicher Abstand Reifen/Kotflügel und Sturzwinkel.
- [ ] Messfehler, Wiederholbarkeit, Verarbeitungszeit, Speicherbedarf und Fehlschläge protokollieren.

**Gate:** Reale Mehransichten-Messung mit nachvollziehbarem Maßstab demonstriert; Ergebnisse gegen unabhängige Referenz geprüft. Falls Ziele nicht erreichbar sind, dokumentieren und zwischen optimiertem Verfahren, Precision Scan und einem frühzeitigen nativen iOS-Spike gemäß Abschnitt 9.5 entscheiden. Keine erfundene Live-3D-Funktion in UI integrieren.

### Phase 1 – Mathematischer MVP

- [ ] Reine Fitment Engine, Sturz- und Reifenformeln, ET-Bereich, Spurplatten und Unsicherheitsregeln.
- [ ] Manuelle Referenzkonfiguration und Abstände eingeben; unbekannte Werte unterstützen.
- [ ] Interaktive 2D-Simulation, aktuelles gegen neues Rad.
- [ ] Reverse Fitment und Testfälle für Randbedingungen.
- [ ] Lokale Speicherung und Ergebnisexport vorbereiten.

**Gate:** Formeln unabhängig geprüft, Unit-Tests bestehen, keine irreführende Freigängigkeitsaussage.

### Phase 2 – Guided Live Scan MVP

- [ ] Automatische Objekterkennung bzw. zunächst hybride CV-/Landmarken-Erkennung.
- [ ] Adaptive Führung, Scanabdeckung, automatische Keyframes, optionale manuelle Korrektur.
- [ ] Reale Mehrbildrekonstruktion, metrische Skalierung und finale Auswertung.
- [ ] OCR der Reifenbeschriftung, Nutzerbestätigung.
- [ ] Auto Scan und Precision Scan mit klar unterscheidbarer Qualität.
- [ ] Fehlende innere Freigängigkeit als unbekannt erfassen; manuelle Messung als Fallback.

**Gate:** Nutzer kann ein Rad selbständig scannen, reale Maße mit nachvollziehbarer Qualität erhalten und eine neue Radkonfiguration simulieren. Unzureichende Scans werden zurückgewiesen oder als Schätzung markiert.

### Phase 3 – Parametrisches 3D und Kollisionen

- [ ] Erfasste Konturen, Reifen-/Felgenhülle, Sichtbarkeitsmaske und Hindernisse zusammenführen.
- [ ] 3D-Darstellung, Querschnitt, kritische Punkte, reale Transformationen.
- [ ] Live-Simulation mit mehreren Messhöhen und Flächen.
- [ ] Reifenmodell mit optionalen Hersteller-/Messdaten; Optimierung des Sturzes.

**Gate:** Bekannte synthetische und reale Testgeometrien ergeben konsistente Abstände und Kollisionen; unbekannte Flächen bleiben explizit unbekannt.

### Phase 4 – Ausbau

- [ ] Digitale Garage, vier Radpositionen, Vergleich links/rechts und Achsen.
- [ ] Kamerabasierte AR-Überlagerung nach stabiler Pose, mit Verlust des Trackings als explizitem Zustand.
- [ ] Airride Mode: unabhängige Scans verschiedener Fahrzeughöhen vergleichen.
- [ ] Steering Scan: statische Scans bei mehreren definierten Lenkwinkeln.
- [ ] Compression Scan: sicher durchgeführte, unabhängige Zustandsmessungen; keine Anweisung zu gefährlichen Belastungstests.
- [ ] Fitment Report als JSON/CSV und später PDF; dokumentierte Annahmen und Unsicherheiten.
- [ ] Optional native iPhone-App bzw. native Tracking-/Tiefensensor-Adapter gemäß Abschnitt 9.5. Der native Machbarkeitsspike kann bei Bedarf bereits nach Phase 0 vorgezogen werden.

## 13. Teststrategie und Referenzfälle

### 13.1 Deterministische Unit-Tests

| Fall | Eingabe | Erwartung |
|---|---|---|
| Identische Räder | 9J ET35 → 9J ET35 | Außen-/Innenänderung 0 mm |
| Geringere ET | 9J ET35 → 9J ET25 | Außen +10 mm, Innen −10 mm |
| Größere Breite | 9J → 10J, gleiche ET | Außen +12,7 mm, Innen +12,7 mm |
| Kombinierter Wechsel | 9J ET35 → 10J ET25 | Außen +22,7 mm, Innen +2,7 mm |
| Spurplatte | 9J ET35, 10 mm Platte statt 0 | Effektive ET25, Außen +10, Innen −10 mm |
| ET-Fenster | 9J ET35, außen 12,4 mm, innen 18,2 mm, Reserve je 5 mm | Effektive ET 27,6–48,2; ganzzahlig 28–48 |
| ET-Fenster mit Zielplatte | wie oben, 5 mm Zielplatte | Nominelle ET 32,6–53,2; ganzzahlig 33–53 |
| Unmögliche Kombination | wie oben, Ziel 12J, Reserve je 5 mm | Kein gemeinsamer ET-Bereich |
| Unbekannter Innenabstand | außen 12,4 mm, innen null | Nur äußerliche ET-Grenze; kein vollständiger Bereich |
| Nominaler Reifen | 255/30 R20 | Flankenhöhe 76,5 mm; Durchmesser 661 mm |
| Sturzrichtung | oberer Messpunkt, negativer Winkel | Verschiebung nach innen; unterer Punkt entgegengesetzt |
| Sturzoptimierung | h=300 mm, Ausgang −1,5°, 10 mm nach innen | ca. −3,41° Gesamtsturz |
| 3D-Rotation | Winkel + inverse Rotation | Ursprünglicher Punkt innerhalb numerischer Toleranz |
| Ungültige Eingaben | NaN, negative Breite, h=0 | Validierungsfehler, keine irreführenden Zahlen |
| Unsicherheit | Abstandsintervall überschneidet Kollisionsgrenze | `uncertain` bzw. konservativer Warnstatus |
| Unkalibrierter Scan | gültige relative Geometrie, kein Maßstab | Keine exakte mm-Angabe |

Zusätzlich Property-based Tests für ET-Monotonie, Invarianz unter gemeinsamer Translation, Links-/Rechts-Spiegelung, Schnitt von Intervallen und korrekte Einheiten.

### 13.2 Visuelle und messtechnische Validierung

- Synthetische 3D-Szenen mit bekannten Kameraintrinsiken, Posen, Abständen, Winkeln, Teilverdeckungen und simulierten Bildfehlern.
- Reale Testvorrichtung mit unabhängig vermessenen Abständen (Messschieber, Messuhr, geeignete Messlehre) und bekannten Winkeln; Messmittel und Referenzunsicherheit dokumentieren.
- Erstes reales Testfahrzeug: Audi S4 B9 Avant mit 20-Zoll-Wheelforce-Felgen. Aktuelle ET, Breite, Reifen und Sturz vor Tests tatsächlich erheben; keine Beispielwerte als Fahrzeugdaten übernehmen.
- Mehrere Fahrzeuge, Radgrößen, Sturzwerte, Lichtbedingungen und Geräte; mindestens mehrere Wiederholungsscans je definierter Testkonfiguration.
- Auto Scan und Precision Scan unabhängig vergleichen. Referenzwerte dürfen nicht zugleich zur Kalibrierung und zur unabhängigen Fehlerprüfung derselben Messgröße verwendet werden.
- Metriken: MAE, Bias, Median, 95. Perzentil absoluter Fehler, maximale Abweichung, Wiederholstreuung, erfolgreiche/abgelehnte Scans, Fehlklassifikationen, Scanzeit, Nachverarbeitungszeit, Speicherbedarf.
- Besonders kritische Fehler erfassen: tatsächliche Überschneidung wird als frei bewertet; verdecktes Hindernis wird als bekannt angenommen; zu eng geschätzte Unsicherheit; falsch gelesene ET/Reifengröße.
- Testmatrix für glänzende/dunkle Karosserie, polierte Felgen, stark konkave Felgen, repetitive Speichen, sehr dunkle Radhäuser und wechselnde Lichtverhältnisse.
- Prüfe die installierte iOS-PWA separat von Browser-Tabs. Emulatoren ersetzen keine Kameratests an realer Hardware.
- Bei nativer Umsetzung: dieselbe Referenzgeometrie mit PWA, nativer RGB-Pipeline und optional LiDAR messen; Geräte mit und ohne LiDAR, Trackingverlust, App-Lifecycle, native Berechtigungen und thermische Belastung testen. Gemeinsame Fitment-Fixtures in XCTest und Vitest ausführen; Ergebnisse innerhalb dokumentierter numerischer Toleranz vergleichen.

### 13.3 E2E und Ausfallszenarien

Kameraberechtigung verweigert, Kamera nicht verfügbar, App im Hintergrund, Scanabbruch, schlechtes Tracking, fehlende Skalierung, unvollständiges Radhaus, Speicherlimit, Worker-Fehler, fehlende WebGPU-Unterstützung, Offline-Neustart, Service-Worker-Update, Datenlöschung und Schema-Migrationen testen.

## 14. Datenschutz, PWA und Performance

- Kamerazugriff ausschließlich nach Nutzeraktion, über sicheren Kontext (HTTPS bzw. geeigneter lokaler Entwicklungsumgebung).
- Kamera beim Verlassen des Scans oder Hintergrundwechsel kontrolliert stoppen; Wiederaufnahme sauber behandeln.
- Bilder standardmäßig lokal verarbeiten. Roh-Keyframes nur so lange aufbewahren, wie für Berechnung bzw. ausdrücklich gewünschte Speicherung erforderlich.
- Keine GPS-Erfassung, keine Telemetrie, keine Registrierungspflicht und keine externen Modell-APIs im MVP.
- Modelle und App-Shell nach initialem Download offline verfügbar machen; Speicherquoten, mögliche Cache-/IndexedDB-Eviction und Browserrestriktionen berücksichtigen. Nutzerexport als Backup anbieten.
- Große Modelldateien lazy laden, Lizenz/Version/Größe dokumentieren. Keine unnötig großen initialen Bundles.
- Worker und WASM-Module abbrechbar; UI responsiv halten. Bei fehlendem `OffscreenCanvas`, WebGPU oder anderen optionalen APIs kontrolliert degradieren.
- Keine API-Schlüssel, Zugangsdaten oder privaten Testbilder in Git einchecken.
- Hosting-Vorschlag: Cloudflare Pages, optional später `fitmentscan.lichtblau.vip` nach ausdrücklicher Freigabe. Keine DNS-Änderung oder Veröffentlichung ohne Auftrag.

## 15. Beispielhafte Ergebnisausgabe (nur Demodaten)

```text
Fahrzeug: Beispiel Audi S4 B9 Avant / vorne links
Referenzfelge: 9 × 20 ET35
Reifen: 255/30 R20
Spurplatten: 0 mm
Sturz: −1,8° (hypothetischer Beispielwert)
Außenabstand: 12,4 mm (fiktiv)
Innenabstand: 18,2 mm (fiktiv)
Radmitte–Kotflügel: 325 mm (fiktiv)
Gewählte statische Reserve: 5 mm außen und innen

Rechnerischer ET-Bereich, gleiche Felgenbreite: 28–48
Theoretisch mögliche Spurplatte bei 5 mm Außenreserve: bis 7 mm ganzzahlig
Theoretisch bündiges Außenfitment bei sonst gleicher Geometrie: ET22,6

Status: Beispielrechnung – keine Messung und keine Freigabe
Dynamischer Freigang: nicht geprüft
```

Ein realer Ergebnisbildschirm zeigt die tatsächliche Herkunft und Unsicherheit jedes Werts. Die Beispielrechnung ignoriert Messunsicherheit und berücksichtigt nur die genannten idealisierten statischen Abstände.

## 16. Prioritäten, offene Entscheidungen und Nicht-Ziele

**P0 (entscheidend):** automatischer geführter Mehrperspektiven-Scan, echte räumliche Messbarkeit, robuste Skalierung, sichtbare Außenkontur, Sturz, transparente Fehlerzustände und mathematisch korrekte ET-Simulation.

**P1:** 3D-Radhausmodell, Reifen- und Innenkonturen, Reverse Fitment, OCR, Garage, Berichte.

**P2 (optionaler Produktausbau):** Live-AR-Overlay, eigenständige native iPhone-App, native Tiefensensoren, dynamische Zustandsvergleiche, umfangreichere Herstellerdaten. Die native Architekturvorbereitung gehört zu P0; ein nativer Spike darf bei blockierter PWA-Messbarkeit ebenfalls vorgezogen werden.

Offen und durch Tests zu entscheiden:

- Ist die gewünschte markerlose Genauigkeit auf den relevanten Smartphones erreichbar, oder braucht Precision Scan eine reale Referenz als Standard für belastbare Millimeterwerte?
- Welche lokale Detektions- und Rekonstruktionspipeline ist schnell und stabil genug auf iOS?
- Liefert eine eigenständige native SwiftUI-/ARKit-App einen ausreichend großen, reproduzierbaren Vorteil gegenüber der PWA? Welchen Beitrag leistet LiDAR gegenüber nativer RGB-Triangulation? Welcher gemeinsame Berechnungskern ist langfristig sinnvoll?
- Welche Teile eines typischen Radhauses sind durch den geführten Scan tatsächlich sichtbar und zuverlässig rekonstruierbar?
- Wie viele Perspektiven/Keyframes sind im Alltag sinnvoll? Welche Qualitätsgrenzen lassen sich aus Referenzmessungen ableiten?
- Welche Reifenmodelle und tatsächlichen Konturdaten sind verfügbar und lizenzierbar?
- Der aktuelle Projektname FitmentScan ist vom Auftraggeber festgelegt. Abschließende Marken-/App-Store-/Domainprüfung, Repository-Einrichtung, DNS, iOS Bundle-ID und finale Logo-/Branding-Freigabe bleiben offen (siehe Abschnitt 2).

**Nicht-Ziele des MVP:** fotorealistischer Ganzfahrzeugscan, automatische Rekonstruktion unsichtbarer Bauteile, garantierte TÜV-Zulassung, verbindliche dynamische Freigängigkeitsfreigabe, vollständige Fahrwerkssimulation, kostenpflichtige Cloud-KI und Fahrzeugdatenbank als Voraussetzung.

## 17. Erster konkreter Arbeitsauftrag an Claude

Starte mit Phase 0 und bearbeite diese Punkte in der angegebenen Reihenfolge:

1. Prüfe den Repository-Stand und lies diese CLAUDE.md vollständig. Verwende FitmentScan als aktuellen Projektnamen gemäß Abschnitt 2. Übernimm die vorgesehenen technischen Kennungen nur, soweit sie mit der vorhandenen Projektstruktur kompatibel sind; führe keine externen Registrierungen, DNS-Änderungen oder Veröffentlichungen ohne Freigabe durch.
2. Erstelle eine kurze Ist-Analyse und einen technischen Implementierungsplan mit Risiken. Verifiziere die verfügbaren Browser- und Bibliotheksfunktionen anhand offizieller Dokumentation. Dokumentiere in `docs/native-ios.md` die native Option, Plattformverträge, gemeinsamen Fixtures und Kriterien für einen vorgezogenen ARKit-Spike.
3. Lege einen lauffähigen, mobil optimierten PWA-Spike für Live-Kamera, automatischen Keyframe-Capture und Qualitätsprüfung an. Verwende keine Demoergebnisse als scheinbar echte Messung.
4. Entwickle ein synthetisches Mehransichten-Testsetup mit bekannter Geometrie und einen Kalibrierungs-/Messprototyp. Unterstütze eine bekannte metrische Referenz; teste danach den markerlosen Ansatz separat.
5. Implementiere die reine Fitment Engine mit den Referenztests aus Abschnitt 13, sobald die benötigten Schnittstellen definiert sind. Halte sie unabhängig vom Scan.
6. Lege `docs/measurement-validation.md` mit konkretem Testablauf für das echte Fahrzeug, Referenzmessungen und leeren Ergebnisfeldern an.
7. Führe Tests und Build aus. Berichte über implementierte Funktionen, tatsächlich nachgewiesene Ergebnisse, nicht getestete Geräte, technische Blocker und nächste Schritte.

Die erste Lieferung muss keine fertige App sein. Entscheidend ist, dass die zentralen technischen Annahmen messbar überprüft werden. Erst nach dieser Prüfung das umfangreiche UI und die weiteren Produktfunktionen ausbauen. Kein eigenmächtiger Wechsel zu Cloud-Verarbeitung oder einer rein nativen Anwendung. Die eigenständige native iPhone-App ist jedoch ausdrücklich eine genehmigungsfähige Produktoption; bei belegten PWA-Grenzen soll Claude sie aktiv als nächsten technischen Schritt vorschlagen.

---

**Leitsatz:** Lieber eine nachvollziehbare, unvollständige Messung als eine optisch überzeugende, aber falsche Millimeterangabe.
