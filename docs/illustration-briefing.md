# Briefing: Bilder und Animationen für die Messanleitungen

Zum Einfügen in ChatGPT (oder ein anderes Grafikwerkzeug). Zuerst den **Master-Prompt** senden,
danach pro Grafik den jeweiligen **Szenen-Prompt**. Jede Lieferung anschließend mit der
**Prüfliste** kontrollieren – die Geometrie muss stimmen, sonst misst der Nutzer falsch.

**Stand 2026-11-29: alle Grafiken geliefert, geprüft und eingebaut** (K1–K6, B1–B2, S1–S3).
Originale und READMEs: `assets/calibration/`, `assets/boden/`, `assets/sturz/`;
ausgelieferte Dateien: `public/calibration/`, `public/boden/`, `public/sturz/`.
Das Briefing bleibt als Vorlage für künftige Grafiken bestehen.

---

## 0. Nächste Version: Grafiken ohne eigenen Rahmen (Stand 2026-12-01)

Die App zeigt Schritt, Titel und Anweisung bereits selbst an. In den bisherigen Grafiken stehen diese
Inhalte noch einmal (Kopfzeile „FITMENTSCAN / SENSOR“, Badge, Titel, Untertitel, „Ruhig halten“,
Fußzeile mit Anweisung, eigener Kartenrahmen). Für die nächste Version bitte **„saubere“ Varianten**
anfordern, mit diesem Zusatz zum Master-Prompt:

> **Saubere Variante:** Nur die Illustration, ohne Kartenrahmen, ohne Kopfzeile, ohne Badge, ohne Titel,
> Untertitel, Statuspunkt und ohne Fußzeile. Transparenter Hintergrund. Format 3:2 (720 × 480),
> Objekt mittig und möglichst groß. Erlaubt bleiben nur Beschriftungen direkt an Bauteilen
> (z. B. „Felgenhorn“, „Türrahmen“, „Kontaktkante“, Pfeil „zum Fahrzeug“) und Winkelangaben.
> **Schrift mindestens 28 px** (in der 720-px-Vorlage), kurze Beschriftungen, höchstens 3 bis 4 pro Grafik:
> Die App zeigt die Grafik auf dem iPhone etwa halb so breit; kleinere Schrift ist draußen nicht lesbar.
> Gleiche Geometrie, Farben und Dateinamen wie bisher, mit dem Zusatz `-clean`
> (z. B. `s1-sturz-a-clean.svg`).

Bis dahin zeigt die App die bisherigen Grafiken ohne zusätzlichen Rahmen.

## 1. Master-Prompt (einmal zu Beginn senden)

> Du erstellst technische Anleitungsgrafiken für die App **FitmentScan** (Sturzmessung mit dem
> iPhone-Neigungssensor). Alle Grafiken folgen exakt diesem Stil:
>
> **Format:** Querformat 3:2, Zeichenfläche 720 × 480 px. Lieferung als **SVG** (bevorzugt,
> sauberer Code ohne Skripte, ohne externe Links, Schrift Arial/Helvetica) **und** als PNG 1080 × 720 px.
> Animationen als **GIF** 720 × 480 px, Endlosschleife, 12–15 fps, 3–5 s, höchstens 1,5 MB,
> plus ein statisches Endbild als SVG/PNG.
>
> **Hintergrund:** Karte mit 24 px Eckenradius, diagonaler Verlauf `#1d242d` → `#101419`,
> feine Kontur `#303943`.
>
> **Layout:**
> - Oben links Kopfzeile in Versalien, 14 px, Laufweite weit: „FITMENT**SCAN** / SENSOR“
>   („SCAN“ in Grün, Rest `#8e9baa`).
> - Linke Spalte (ca. 30–200 px): Badge mit Schrittnummer (z. B. „1 / 2“) auf `#23392f` mit grüner
>   Schrift `#78edaa`; darunter Titel 23 px fett weiß; Untertitel 14 px `#b7c2cf`;
>   darunter grüner Punkt mit „Ruhig halten“ (nur bei Messpositionen, nicht bei Bewegungen).
> - Rechts die Illustration, Objekt mittig um x ≈ 370–470.
> - Unten Trennlinie `#37414c` bei y = 415, darunter eine Zeile Anweisung, 15 px, `#e5e9ef`.
>
> **Farben:** Akzentgrün `#41f289`, Text weiß `#f2f5f8`, Nebentext `#b7c2cf`, Holz (Türrahmen)
> Verlauf `#b28a63` → `#8d674a` → `#62452f`, Aluminium-Lineal hellgrau mit Glanz,
> Klebeband `#f5c542`.
>
> **iPhone-Darstellung (Pflicht):**
> - Generisches modernes iPhone **ohne Hülle**, Rahmen metallisch hell.
> - **Vorderseite:** dunkelgrünes Display, Dynamic-Island-Pille oben, grüner Pfeil nach oben mit
>   Text „OBEN“ in der Displaymitte, Home-Indikator unten.
> - **Rückseite:** graublau, **Kameramodul mit 3 Linsen und Blitz**. Bei Blick auf die Rückseite mit
>   Oberkante oben sitzt das Kameramodul **oben links**. (Daraus folgt: kopfüber mit Rückseite zum
>   Betrachter → unten rechts.)
> - Die **anliegende Gehäusekante** wird als dicker grüner Strich hervorgehoben.
>
> **Regeln:** Keine Buttons, keine Statusanzeigen der App, keine Messwerte, keine Logos außer der
> Kopfzeile, keine Personen nötig (höchstens eine angedeutete Hand ohne Details). Neigungen dürfen zur
> Verdeutlichung **übertrieben** dargestellt werden (z. B. 5° statt 1°), dann mit dem Vermerk
> „übertrieben dargestellt“. Alle Texte auf Deutsch.
>
> Bestätige kurz, dann schicke ich dir die einzelnen Szenen.

---

## 2. Szenen-Prompts

Dateinamen bitte genau so verwenden (Ordner in Klammern).

### Kalibrierung (`kalibrierung/`)

**K1 – Gerade halten** · `k1-gerade.svg/.png`
> Frontansicht, kein Türrahmen. iPhone hochkant, **Vorderseite zum Betrachter**, exakt senkrecht.
> Gestrichelte senkrechte Lotlinie hinter dem Gerät durch die Mitte, Beschriftung „senkrecht“.
> Badge „1 / 6“, Titel „Gerade halten“, Untertitel „Display zu dir“.
> Anweisung: „Hochkant und gerade halten, dann ruhig halten.“

**K2 – Nach rechts kippen** · `k2-kippen.gif` + Endbild `k2-kippen.svg/.png`
> Wie K1. Animation: Das iPhone dreht sich in der Bildebene um seine **Unterkante (Mitte)**, die
> **Oberkante wandert nach rechts** bis 15°, hält 1 s, kehrt zurück. Lotlinie bleibt stehen.
> Winkelbogen zwischen Lot und Geräteachse mit „15°“. Badge „2 / 6“, Titel „Nach rechts kippen“,
> Untertitel „ca. 15°, höchstens 25°“. Endbild = 15°-Lage.
> Anweisung: „Oberkante nach rechts kippen und so ruhig halten.“

**K3 / K4** – bereits vorhanden.

**K5 – Bildschirm nach unten ablegen** · `k5-ablegen.svg/.png`
> **Draufsicht** von oben auf eine Tischplatte (heller Grauton). iPhone liegt **mit dem Display nach
> unten**, man sieht also die **Rückseite**, Oberkante zeigt im Bild **nach oben**, Kameramodul daher
> **oben links**. Zwei gelbe Klebestreifen markieren **diagonal gegenüberliegende Ecken** (oben links
> außen, unten rechts außen). Grüner Pfeil über dem Gerät nach oben mit „Oberkante“.
> Badge „5 / 6“, Titel „Display nach unten ablegen“, Untertitel „Stelle mit Klebeband markieren“.
> Anweisung: „Mit dem Display nach unten zwischen die Markierungen legen.“

**K6 – Drehen und wieder ablegen** · `k6-drehen.gif` + Endbild `k6-drehen.svg/.png`
> Wie K5. Animation: Gerät hebt sich leicht an (Schatten wird weicher), **dreht sich in der Bildebene
> um 180° um seine Mitte** (Hochachse), senkt sich wieder exakt zwischen dieselben Klebestreifen.
> Endlage: Oberkante zeigt **nach unten**, Kameramodul **unten rechts**, Pfeil „Oberkante“ zeigt nach
> unten. Klebestreifen bewegen sich nicht. Badge „6 / 6“, Titel „Um 180° drehen“, Untertitel
> „Gleiche Stelle, Display bleibt unten“.
> Anweisung: „Um 180° drehen und genau dort wieder ablegen.“

### Bodenneigung (`boden/`)

**B1 – Lineal am Boden, Lage A** · `b1-boden-a.svg/.png`
> Schräge Draufsicht (ca. 45° von oben) auf den Boden neben einem Vorderrad. Man sieht die
> Fahrzeugseite angedeutet (Schweller, Radhaus, Reifen auf dem Boden). Ein **langes Aluminiumlineal
> (ca. 1 m) liegt flach auf dem Boden, quer zur Fahrzeuglängsachse**, direkt neben der
> Reifenaufstandsfläche, und ragt vom Fahrzeug nach außen. Das iPhone liegt **mit dem Display nach
> unten** auf dem Lineal, Längsachse entlang des Lineals, **Oberkante zeigt zum Fahrzeug**.
> Kameramodul am **fahrzeugseitigen Ende**. Grüner Pfeil „zum Fahrzeug“. Badge „A“, Titel
> „Bodenneigung messen“, Untertitel „Lage A: Oberkante zum Fahrzeug“.
> Anweisung: „Lineal quer zum Fahrzeug neben den Reifen, Gerät Display unten darauf.“

**B2 – Lage B (Drehung)** · `b2-boden-b.gif` + Endbild `b2-boden-b.svg/.png`
> Wie B1. Animation: Gerät hebt leicht ab, **dreht sich um 180° um die Hochachse**, liegt wieder an
> derselben Stelle auf dem Lineal. Endlage: **Oberkante zeigt vom Fahrzeug weg**, Kameramodul am
> **äußeren Ende**. Lineal bewegt sich nicht. Badge „B“, Untertitel „Lage B: Oberkante vom Fahrzeug weg“.
> Anweisung: „Um 180° drehen, gleiche Stelle, Display bleibt unten.“

### Sturzmessung am Rad (`sturz/`)

Geometrie verbindlich: Beispiel **vorne links**, Betrachter steht **hinter dem Vorderrad und blickt
nach vorn** (Fahrtrichtung). Das Fahrzeuginnere liegt damit **rechts** vom Rad, die Radaußenseite
**links**. Das Lineal liegt **senkrecht an oberem und unterem Felgenhorn** (nicht am Reifen).
Das iPhone steht **außen (links) am Lineal**, **Display zum Betrachter** (also entlang der
Fahrzeuglängsachse nach hinten), und berührt das Lineal mit seiner **rechten Längskante**.

**S1 – Aufbau, Lage A** · `s1-sturz-a.svg/.png`
> Zwei Bildhälften statt Textspalte möglich; Kopfzeile und Fußzeile bleiben.
> **Links (klein, 3/4-Perspektive):** Vorderrad mit Felge, langes gerades Lineal senkrecht über die
> Felge, an oberem und unterem **Felgenhorn** anliegend (zwei grüne Kontaktpunkte), Reifenflanke
> berührt es **nicht** (kleiner Spalt sichtbar, Hinweis „nicht an den Reifen“).
> **Rechts (groß, Ansicht entlang der Fahrzeuglängsachse von hinten):** Rad als schmale, senkrechte
> Silhouette, Lineal daran, iPhone hochkant **links** neben dem Lineal, **rechte Längskante grün**
> am Lineal, Display zum Betrachter mit Pfeil „OBEN“. Rad, Lineal und Gerät **gemeinsam leicht
> geneigt: Oberseite nach rechts (= nach innen)**, ca. 5°, Vermerk „übertrieben dargestellt“.
> Gestrichelte Lotlinie mit Winkelbogen, Beschriftung „negativer Sturz: Oberseite nach innen“.
> Pfeil „Fahrzeuginnenseite →“ rechts. Badge „A“, Titel „Sturz messen“, Untertitel
> „Lage A: Oberkante oben“.
> Anweisung: „Lineal an die Felgenhörner, Gerät mit der rechten Kante anlegen, ruhig halten.“

**S2 – Lage B (Umschlag)** · `s2-sturz-b.gif` + Endbild `s2-sturz-b.svg/.png`
> Rechte Ansicht wie S1. Animation wie die gelieferte Kalibrier-Drehung: Gerät dreht sich **180° um
> die waagerechte Querachse, die senkrecht in das Lineal zeigt**. **Dieselbe rechte Längskante bleibt
> durchgehend am Lineal**. Endlage: **kopfüber**, **Rückseite zum Betrachter**, Kameramodul
> **unten rechts** (nahe am Lineal), Neigung unverändert mit Rad und Lineal. Zwischenstufen 0°, 30°,
> 60°, 90°, 120°, 150°, 180° mit Gradanzeige links wie in der Vorlage („Bewegungsbeispiel“).
> Badge „B“, Untertitel „Lage B: kopfüber, gleiche Kante“.
> Anweisung: „Um 180° über die Querachse drehen, gleiche Kante bleibt am Lineal.“

**S3 – Seitenwahl (optional)** · `s3-seiten.svg/.png`
> Draufsicht auf ein Fahrzeug (schematisch) mit vier Rädern. Für jedes Rad ein kleines Augen-Symbol,
> wo der Nutzer steht, damit die **rechte Längskante** anliegt: links-vorn und links-hinten jeweils
> **hinter dem Rad, Blick nach vorn**; rechts-vorn und rechts-hinten jeweils **vor dem Rad, Blick nach
> hinten**. Titel „Wo stehe ich?“, Anweisung: „So liegt immer die rechte Kante am Lineal.“

---

## 3. Prüfliste für jede gelieferte Grafik

- [ ] Format 720 × 480 (SVG) bzw. 1080 × 720 (PNG); GIF ≤ 1,5 MB, Endlosschleife.
- [ ] SVG enthält **keine** `<script>`, `onload`, externen Links, eingebetteten Webfonts.
- [ ] Display-Seite: grünes Display mit „OBEN“; Rückseite: Kamera **oben links** bei Oberkante oben,
      **unten rechts** bei kopfüber.
- [ ] Richtige **Kante** grün und anliegend (Kalibrierung und Sturz: rechte Längskante).
- [ ] Drehachse korrekt: K6/B2 um die **Hochachse** (Display bleibt unten); K4/S2 um die **Querachse
      ins Lineal** (gleiche Kante bleibt anliegend).
- [ ] Lineal an den **Felgenhörnern**, nicht am Reifen (S1/S2); Lineal am Boden **quer** zum Fahrzeug (B1/B2).
- [ ] Neigungsrichtung beim Sturz: Oberseite **nach innen** = negativer Sturz.
- [ ] Keine App-Buttons, keine Messwerte, Texte auf Deutsch, Farben laut Master-Prompt.

Lieferung als ZIP mit den Ordnern `kalibrierung/`, `boden/`, `sturz/` und je einer kurzen README
wie beim ersten Paket. Ich baue die Dateien dann wie `K3/K4` ein (`public/calibration/` usw.).
