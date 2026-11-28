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
- Jede Ablesung mittelt ca. 1,5 s Sensordaten nach 1,5 s Beruhigungszeit. Ist die Streuung größer
  als 0,15° (Startwert, nicht validiert), wird die Ablesung verworfen.

## 1. Gerätekalibrierung (einmal pro Gerät)

Gilt pro Browser bzw. installierter App: Safari-Tab und installierte PWA speichern getrennt.

1. **Richtungstest:** Gerät hochkant, Bildschirm zu dir. Ausgangslage aufnehmen, dann Oberkante
   deutlich nach rechts kippen und erneut aufnehmen. Erkennt eine abweichende Achsenrichtung.
2. **Seitenkante:** rechte Längskante an eine feste, gerade Kante (Türrahmen, Schrank), Oberkante oben;
   dann 180° drehen, dieselbe Kante anliegend, Oberkante unten. Ergibt den Versatz der Seitenkante.
3. **Bildschirm nach unten:** auf eine feste Fläche legen, dann auf derselben Stelle 180° drehen.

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
- Kompletter Ablauf im Browser mit simulierten Sensordaten (0,6° Versatz, Boden 0,4°, Rad 1,5°
  nach innen): Ergebnis −1,90° wie erwartet.
- **Nicht geprüft:** echtes iPhone oder Android-Gerät, echte Sensorstreuung, iOS-Freigabedialog.
