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
| Fahrzeug | Audi S4 B9 Avant | Auftraggeber |
| Fahrwerk | Original DCC (adaptive Dämpfer, keine Tieferlegung angegeben) | Auftraggeber |
| Felge | Wheelforce 20 × 9 ET28 (nominelle Maulweite 228,6 mm) | Auftraggeber (`user_input`) |
| Reifen | 245/30 R20 Bridgestone Potenza Sport | Auftraggeber (`user_input`) |
| Reifen nominal (abgeleitet) | Flanke 73,5 mm, Durchmesser 655 mm | `nominal`, keine Messung |
| Gleiche Größe an beiden Achsen | Ja, vorne und hinten 20 × 9 ET28, 245/30 R20 | Auftraggeber |
| Spurplatte / Distanzscheibe | Keine (0 mm) | Auftraggeber |
| Ist-Sturz | Unbekannt. Keine Achsvermessung vorhanden; nur grob per Neigungsmesser möglich | – |
| Werks-Sollwert Sturz | Nicht belegt. Nur widersprüchliche Forenangaben gefunden; offizielle Quelle: Audi-Reparaturleitfaden (erWin) oder Achsvermessungsprotokoll einer Werkstatt. Abhängig von der Fahrwerks-PR-Nummer (Fahrzeugdatenträger). Ein Sollwert mit Toleranz ist keine Messung des Ist-Zustands. | – |
| Luftdruck, Beladung, Fahrzeughöhe | _zu erfassen_ | – |
| Zustand Radhaus, Schmutz, Lackzustand | _zu erfassen_ | – |

## 3. Referenzmessmittel

| Messmittel | Messgröße | Auflösung | Kalibrierstatus | Unsicherheit |
|---|---|---|---|---|
| Messschieber | Außenabstand, Felgenbreite | _zu erfassen_ | _zu erfassen_ | _zu erfassen_ |
| Neigungsmesser / Wasserwaage | Sturz (grob) | _zu erfassen_ | _zu erfassen_ | Grob; Genauigkeit gegen Zielwert 0,2° nicht ausreichend belegt |
| iPhone-Neigungssensor in FitmentScan (Umschlagmessung, siehe `inclinometer.md`) | Sturz | _zu erfassen_ | Gerätekalibrierung: _Datum_ | Nicht validiert; nicht unabhängig, wenn der Scan denselben Sensor nutzt |
| Messuhr / Messlehre | Abstand, Versatz | nicht verfügbar | – | – |
| Achsvermessung (Werkstatt) | Ist-Sturz als Referenz | nicht verfügbar | – | – |
| Gedruckter Referenzmarker (Precision Scan) | Maßstab | nicht vorgesehen (markerlos bevorzugt) | – | – |

**Folge:** Ohne Achsvermessung oder Messuhr fehlt eine belastbare unabhängige Sturz-Referenz. Die Sturz-Messung kann in dieser Phase nur als grobe Plausibilitätsprüfung dienen. Ein Gate-Nachweis für den Sturz braucht ein genaueres Referenzmittel.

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
| T7 | Installierte iOS-PWA (nicht Browser-Tab) | Auto | ≥ 3 | _offen_ |
| T8 | Android Chrome | Auto | ≥ 3 | _offen_ |
| T9 | Unvollständiges Radhaus (Sichtbarkeitstest) | Auto | ≥ 3 | _offen_ |

## 5. Messablauf

1. Referenzmessungen vor dem Scan durchführen und protokollieren (Zeitstempel, Messmittel, Ergebnis).
2. Fahrzeug unbewegt auf ebenem Untergrund, Räder geradeaus. Position und Lichtverhältnisse dokumentieren.
3. Scan mit fester Kamera und Zoomstufe. Anzahl der Keyframes, Scanzeit und Abbrüche notieren.
4. Rekonstruktion; Maßstabsquelle, Reprojektionsfehler und Mehransichten-Konsistenz notieren.
5. Ergebnis gegen Referenz vergleichen.
6. Scan wiederholen (mindestens 3 Durchläufe je Konfiguration).

## 6. Auswertung

Metriken pro Messgröße (Außenabstand, Sturz). Der Modus ist markerlos (Auto Scan):

| Metrik | Ergebnis Auto (markerlos) |
|---|---|
| MAE | _offen_ |
| Bias | _offen_ |
| Median absoluter Fehler | _offen_ |
| 95. Perzentil absoluter Fehler | _offen_ |
| Maximale Abweichung | _offen_ |
| Wiederholstreuung | _offen_ |
| Erfolgreiche / abgelehnte Scans | _offen_ |
| Scanzeit | _offen_ |
| Nachverarbeitungszeit | _offen_ |
| Speicherbedarf | _offen_ |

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

Ist das Gate nicht erreicht, wird dokumentiert und zwischen optimiertem markerlosem Verfahren
und einem nativen iOS-Spike (siehe `native-ios.md`) entschieden. Die Entscheidung braucht eine Freigabe.

**Aktueller Status:** nicht durchgeführt.
