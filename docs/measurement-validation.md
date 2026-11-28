# Messvalidierung und Testplan

Stand: Phase 0. Quelle: CLAUDE.md, Abschnitte 5.3, 13.2 und 17 (Schritt 6).

**Hinweis:** Alle Ergebnisfelder sind absichtlich leer. Es liegen noch keine Messungen vor.
Keine Beispielwerte aus CLAUDE.md dürfen als Fahrzeugdaten übernommen werden.

## 1. Ziel

Nachweisen, ob markerlose oder markerbasierte Mehransichtenmessung einen metrisch belastbaren
Außenabstand Reifen/Kotflügel und einen Sturzwinkel liefert. Ausgangspunkt ist eine
unabhängige Referenz, keine App-Schätzung.

## 2. Testfahrzeug

| Feld | Wert | Quelle |
|---|---|---|
| Fahrzeug | Audi S4 B9 Avant (laut Auftrag) | Auftraggeber |
| Position | vorne links / vorne rechts / hinten links / hinten rechts | – |
| Felge | 20″ Wheelforce (Breite, ET, Lochkreis, Mittenbohrung) | _zu erfassen_ |
| Reifen | Dimension, Hersteller, Modell | _zu erfassen_ |
| Spurplatte / Distanzscheibe | _zu erfassen_ | _zu erfassen_ |
| Ist-Sturz (Achsvermessung, Datum) | _zu erfassen_ | _zu erfassen_ |
| Luftdruck, Beladung, Fahrzeughöhe | _zu erfassen_ | _zu erfassen_ |
| Zustand Radhaus, Schmutz, Lackzustand | _zu erfassen_ | _zu erfassen_ |

## 3. Referenzmessmittel

| Messmittel | Messgröße | Auflösung | Kalibrierstatus | Unsicherheit |
|---|---|---|---|---|
| Messschieber | Außenabstand, Felgenbreite | _zu erfassen_ | _zu erfassen_ | _zu erfassen_ |
| Messuhr / Messlehre | Abstand, Versatz | _zu erfassen_ | _zu erfassen_ | _zu erfassen_ |
| Achsvermessung / Neigungsmesser | Sturz | _zu erfassen_ | _zu erfassen_ | _zu erfassen_ |
| Gedruckter Referenzmarker (Precision Scan) | Maßstab | _zu erfassen_ | Druckmaß geprüft: _ja/nein_ | _zu erfassen_ |

Referenzwerte dürfen nicht zugleich zur Kalibrierung und zur unabhängigen Fehlerprüfung derselben Messgröße dienen.

## 4. Testmatrix

| Nr. | Bedingung | Modus | Wiederholungen | Ergebnis |
|---|---|---|---|---|
| T1 | Matte Karosserie, Tageslicht, Auto Scan | Auto | ≥ 3 | _offen_ |
| T2 | Glänzende Karosserie, Tageslicht | Auto | ≥ 3 | _offen_ |
| T3 | Polierte Felge, konkave Felge | Auto | ≥ 3 | _offen_ |
| T4 | Repetitive Speichen | Auto | ≥ 3 | _offen_ |
| T5 | Dunkles Radhaus, schwarzer Reifen | Auto | ≥ 3 | _offen_ |
| T6 | Schwaches Licht / Gegenlicht | Auto | ≥ 3 | _offen_ |
| T7 | Gleiche Szene | Precision (Marker) | ≥ 3 | _offen_ |
| T8 | Installierte iOS-PWA (nicht Browser-Tab) | Auto | ≥ 3 | _offen_ |
| T9 | Android Chrome | Auto | ≥ 3 | _offen_ |
| T10 | Unvollständiges Radhaus (Sichtbarkeitstest) | Auto | ≥ 3 | _offen_ |

## 5. Messablauf

1. Referenzmessungen vor dem Scan durchführen und protokollieren (Zeitstempel, Messmittel, Ergebnis).
2. Fahrzeug unbewegt auf ebenem Untergrund, Räder geradeaus. Position und Lichtverhältnisse dokumentieren.
3. Scan mit fester Kamera und Zoomstufe. Anzahl der Keyframes, Scanzeit und Abbrüche notieren.
4. Rekonstruktion; Maßstabsquelle, Reprojektionsfehler und Mehransichten-Konsistenz notieren.
5. Ergebnis gegen Referenz vergleichen.
6. Scan wiederholen (mindestens 3 Durchläufe je Konfiguration).

## 6. Auswertung

Metriken pro Messgröße (Außenabstand, Sturz) und pro Modus getrennt:

| Metrik | Ergebnis Auto | Ergebnis Precision |
|---|---|---|
| MAE | _offen_ | _offen_ |
| Bias | _offen_ | _offen_ |
| Median absoluter Fehler | _offen_ | _offen_ |
| 95. Perzentil absoluter Fehler | _offen_ | _offen_ |
| Maximale Abweichung | _offen_ | _offen_ |
| Wiederholstreuung | _offen_ | _offen_ |
| Erfolgreiche / abgelehnte Scans | _offen_ | _offen_ |
| Scanzeit | _offen_ | _offen_ |
| Nachverarbeitungszeit | _offen_ | _offen_ |
| Speicherbedarf | _offen_ | _offen_ |

**Kritische Fehlerfälle** (jeder Einzelfall ist ein Befund):

- Tatsächliche Überschneidung wird als frei bewertet.
- Verdecktes Hindernis wird als bekannt angenommen.
- Unsicherheit ist zu eng geschätzt.
- ET oder Reifengröße wird falsch gelesen.

## 7. Gate (Phase 0)

Bestanden nur, wenn gleichzeitig gilt:

- Reale Mehransichten-Messung mit nachvollziehbarem Maßstab.
- Ergebnisse gegen unabhängige Referenz geprüft und dokumentiert.
- Abweichungen mit Unsicherheit ausgewiesen.

Ist das Gate nicht erreicht, wird dokumentiert und zwischen optimiertem Verfahren, Precision Scan
und einem nativen iOS-Spike (siehe `native-ios.md`) entschieden. Die Entscheidung braucht eine Freigabe.

**Aktueller Status:** nicht durchgeführt.
