# Sturzmessung mit dem Neigungssensor

Stand: 2026-11-28. Manuelle Kontaktmessung mit dem Beschleunigungssensor des Smartphones.
Die Genauigkeit ist **nicht validiert**. Das Ergebnis ersetzt keine Achsvermessung.

Code: `src/domain/inclinometer/` (Rechnung, getestet), `src/features/inclinometer/` (Oberfläche).

## Grundsätze

- **Die Rückseite wird nie als Anlage genutzt**, weil der Kamerabuckel übersteht.
  Rad: lange Seitenkante am Lineal. Boden und Kalibrierung: Bildschirm nach unten.
- **Umschlagmessung** bei jeder Ablesung: Lage A, dann 180° gedreht an derselben Stelle (Lage B).
  Winkel = (A − B) / 2. Ein konstanter Sensor- oder Gehäuseversatz fällt dabei heraus.
- Ohne Hülle messen. Tasten an der Längskante dürfen das Lineal nicht berühren.
- **Ablauf jeder Ablesung:** Antippen → die App wartet, bis das Gerät in der verlangten Lage liegt
  und ruhig ist → Countdown 3 – 2 – 1 mit Ton → Messung (ca. 1,5 s) → Doppelton. Bewegt sich das Gerät
  während des Countdowns, wartet die App erneut. Bei Umschlaglage B muss das Gerät erst bewegt werden
  (Gyroskop bzw. Lageänderung), damit nicht versehentlich Lage A noch einmal gemessen wird.
- Die Kalibrierung speichert das Vorzeichen der Schwerkraft (`gravitySign`). Damit erkennt die App
  „Bildschirm unten“ und „Oberkante unten“ sicher.
- Ist die Streuung einer Ablesung größer als 0,15° (Startwert, nicht validiert), wird sie verworfen.
- Töne: tiefer Ton = Lage erkannt, kurze Töne = Countdown, Doppelton = fertig, langer tiefer Ton = Fehler.
  Auf dem iPhone kann der Stummschalter die Töne unterdrücken.
- **Blitz als Signal (optional):** Schalter im Sensor-Abschnitt und im Kalibrier-Dialog. Muster:
  zwei kurze Blitze = Lage erkannt, ein Blitz pro Countdown-Sekunde, zwei lange Blitze = fertig,
  fünf schnelle Blitze = Fehler. Technik: Rückkamera per `getUserMedia`, `torch` per
  `applyConstraints`; es werden keine Bilder verarbeitet. Unterstützung ist geräteabhängig
  (Chrome Android; iOS Safari laut WebKit-Bugtracker ab iOS 17, mit offenen Fehlern beim Auslesen
  des Zustands). Nur ein erfolgreicher Schaltversuch zählt; sonst meldet die App „nicht unterstützt“.
  Die Kamera wird beim Verlassen der Seite bzw. des Bereichs gestoppt.

## 1. Gerätekalibrierung (einmal pro Gerät)

Geführter Dialog mit animierten Skizzen, sechs Schritte, Knopf „Kalibrieren“ immer an derselben Stelle.
Gilt pro Browser bzw. installierter App: Safari-Tab und installierte PWA speichern getrennt.

1. **Gerade halten:** hochkant, Bildschirm zu dir. Bestimmt die Schwerkraft-Richtung des Geräts.
2. **Nach rechts kippen:** ca. 15°. Erkennt eine abweichende Achsenrichtung.
3. **Seitenkante anlegen:** rechte Längskante an eine feste, senkrechte Kante (Türrahmen), Oberkante oben.
4. **Um 180° drehen:** dieselbe Kante bleibt anliegend, Oberkante unten, Rückseite zum Nutzer.
5. **Bildschirm nach unten ablegen:** auf eine markierte Stelle eines Tisches.
6. **Drehen und wieder ablegen:** 180° gedreht auf dieselbe Stelle.

Ergebnis: Versatz Seitenkante, Versatz Bildschirm unten, Richtung, größte Streuung. Zur Kontrolle zeigt
der Dialog auch die Neigung von Türrahmen und Tisch; diese gehören nicht zum Gerät.

Der gespeicherte Versatz dient zur Live-Anzeige und als Plausibilitätsprüfung: Weicht der Versatz
einer Radmessung um mehr als 0,3° (Startwert) davon ab, lag das Gerät vermutlich ungleich an.

## 2. Umgebung (Boden)

Pro Standort und Rad. Ein langes, gerades Lineal (ab ca. 1 m) quer zum Fahrzeug direkt neben die
Aufstandsfläche legen. Gerät mit dem Bildschirm nach unten darauf, Oberkante zum Fahrzeug (A),
dann 180° drehen, Oberkante vom Fahrzeug weg (B). Ergebnis: Bodenanstieg zum Fahrzeug hin.

Einschränkung: Gemessen wird die örtliche Bodenneigung, nicht die exakte Ebene durch die
Aufstandspunkte der Räder.

## 3. Sturz messen

1. Räder geradeaus, Fahrzeug unbewegt, normale Beladung.
2. Gerades Lineal senkrecht an oberes und unteres Felgenhorn legen, **nicht** an die Reifenflanke.
3. Gerät hochkant mit einer Längskante am Lineal, Bildschirm zeigt entlang des Fahrzeugs.
   In der App die anliegende Kante wählen (rechts oder links, vom Bildschirm aus gesehen).
4. Lage A (Oberkante oben), dann Lage B (um 180° gedreht, gleiche Kante, Oberkante unten).
5. Mindestens 3 Wiederholungen, das Lineal dazwischen neu anlegen.

Rechnung: Sturz = −(Neigung der Radoberseite nach innen + Bodenanstieg zum Fahrzeug).
Negativer Sturz = Radoberseite nach innen (CLAUDE.md, 7.1).

## Ergebnis und Status

- Quelle `measured`, Methode „Kontakt-Neigungsmesser, Umschlagmessung“.
- Status `estimated` mit Bodenmessung und mindestens 2 Wiederholungen, sonst `uncertain`.
- Angegebene Spannweite = Minimum bis Maximum der Wiederholungen. Sie beschreibt nur die
  Wiederholbarkeit, keine validierte Genauigkeit. Die Unsicherheit der Bodenmessung ist nicht enthalten.

## Grenzen

- Apple und Google geben keine Genauigkeit für den Neigungssensor an. Ob 0,2° erreicht werden,
  muss gegen eine unabhängige Referenz (Achsvermessung) geprüft werden.
- **Nicht unabhängig vom Kamerascan**, wenn dieser die Senkrechte aus demselben Sensor ableitet.
  Für die Validierung des Scans ist eine Achsvermessung die bessere Referenz.
- Felgenhörner können beschädigt oder ungleich sein; das Lineal muss sauber anliegen.

## Geprüft

- Rechnung mit synthetischen Schwerkraftvektoren, beiden Vorzeichenkonventionen und simuliertem
  Sensorversatz (`tests/unit/inclinometer.test.ts`).
- Platzierungserkennung (`tests/unit/placement.test.ts`).
- Kompletter Ablauf im Browser mit simulierten Sensordaten inklusive Kalibrier-Dialog (0,6° Versatz,
  Boden 0,4°, Rad 1,5° nach innen): Versatz 0,60° erkannt, Ergebnis −1,90° wie erwartet.
- **iPhone des Auftraggebers (2026-11-28):** Blitz-Signal funktioniert, Kalibrier-Dialog vollständig
  durchlaufen. Modell, iOS-Version und Kalibrierwerte noch nicht dokumentiert.
- **Nicht geprüft:** Android-Gerät, Boden- und Sturzmessung am Fahrzeug, Genauigkeit gegen Referenz.
