/**
 * Kontakt-Neigungsmesser mit dem Beschleunigungssensor des Smartphones.
 *
 * Reine, deterministische Funktionen ohne Browser-Abhängigkeit. Eingabe ist der
 * Schwerkraftvektor (z. B. `DeviceMotionEvent.accelerationIncludingGravity`) in
 * Gerätekoordinaten: x nach rechts, y zur Oberkante, z aus dem Bildschirm heraus.
 *
 * Vorzeichenunabhängigkeit: Manche Plattformen melden den Vektor mit umgekehrtem
 * Vorzeichen. Die Formeln sind gegen einen globalen Vorzeichenwechsel invariant.
 * Eine abweichende Achsen-Händigkeit fängt der Richtungstest der
 * Gerätekalibrierung ab (`pitchSign`).
 *
 * Messhaltungen (die Rückseite wird wegen des Kamerabuckels nie als Anlage genutzt):
 * - `edge`: Gerät hochkant, eine lange Seitenkante liegt am senkrechten Lineal an,
 *   Bildschirm zeigt entlang des Fahrzeugs. Positiver Winkel = Oberkante zur rechten
 *   Gerätekante (+x, vom Bildschirm aus gesehen) gekippt.
 *   Umschlag: 180° um die Achse ins Lineal drehen; dieselbe Kante bleibt anliegend,
 *   Oberkante zeigt nach unten.
 * - `flat_down`: Gerät liegt mit dem Bildschirm nach unten auf einer Fläche.
 *   Positiver Winkel = Oberkante höher als Unterkante.
 *   Umschlag: 180° um die Senkrechte drehen, Bildschirm bleibt unten.
 *
 * Umschlagmessung: Ablesung A in Normallage, Ablesung B in Umschlaglage an derselben
 * Stelle. Winkel = (A − B) / 2, Versatz = (A + B) / 2.
 */

import type { Measurement } from '../measurement/types';

export interface GravityVector {
  x: number;
  y: number;
  z: number;
}

export type Posture = 'edge' | 'flat_down';

export type AngleReading =
  | { ok: true; angleDeg: number }
  | { ok: false; reason: 'not_finite' | 'not_static' | 'wrong_orientation' };

export const STANDARD_GRAVITY = 9.80665;

/** Erlaubter Betrag des Vektors relativ zu g; außerhalb wird das Gerät bewegt. */
const MIN_RELATIVE_MAGNITUDE = 0.85;
const MAX_RELATIVE_MAGNITUDE = 1.15;

/** Maximale Abweichung von der vorgesehenen Haltung, bevor die Ablesung verworfen wird. */
export const MAX_POSTURE_ANGLE_DEG = 30;

/**
 * Startwert für die zulässige Streuung einer Ablesung (Standardabweichung der Samples).
 * Kein validierter Grenzwert; im Messprotokoll zu bestätigen.
 */
export const DEFAULT_MAX_SAMPLE_STD_DEG = 0.15;

/**
 * Startwert für die zulässige Abweichung zwischen dem Versatz einer Radmessung und
 * dem kalibrierten Geräteversatz. Größere Abweichung deutet auf ungleiches Anlegen hin.
 */
export const DEFAULT_MAX_OFFSET_DEVIATION_DEG = 0.3;

const DEG_PER_RAD = 180 / Math.PI;

/** Winkel einer einzelnen Ablesung in der gewählten Haltung. */
export function readAngle(posture: Posture, g: GravityVector): AngleReading {
  if (![g.x, g.y, g.z].every(Number.isFinite)) {
    return { ok: false, reason: 'not_finite' };
  }
  const magnitude = Math.hypot(g.x, g.y, g.z);
  if (
    magnitude < MIN_RELATIVE_MAGNITUDE * STANDARD_GRAVITY ||
    magnitude > MAX_RELATIVE_MAGNITUDE * STANDARD_GRAVITY
  ) {
    return { ok: false, reason: 'not_static' };
  }

  let main: number;
  let tilt: number;
  let off: number;
  let direction: 1 | -1;
  if (posture === 'edge') {
    // Schwerkraft entlang y; Kippung in der Bildschirmebene (x/y); z = Abweichung
    main = g.y;
    tilt = -g.x;
    off = g.z;
    direction = 1;
  } else {
    // Schwerkraft entlang z (Bildschirm unten); Kippung entlang y; x = Abweichung
    main = g.z;
    tilt = g.y;
    off = g.x;
    direction = -1;
  }
  const sign = Math.sign(main);
  if (sign === 0) {
    return { ok: false, reason: 'wrong_orientation' };
  }
  const angleDeg = direction * Math.atan2(tilt * sign, main * sign) * DEG_PER_RAD;
  const sideways = Math.atan2(Math.abs(off), Math.abs(main)) * DEG_PER_RAD;
  if (Math.abs(angleDeg) > MAX_POSTURE_ANGLE_DEG || sideways > MAX_POSTURE_ANGLE_DEG) {
    return { ok: false, reason: 'wrong_orientation' };
  }
  return { ok: true, angleDeg };
}

export interface SampleSummary {
  n: number;
  meanDeg: number;
  stdDeg: number;
}

/** Mittelwert und Stichproben-Standardabweichung einer Ablesungsserie. */
export function summarizeSamples(values: readonly number[]): SampleSummary {
  if (values.length < 2) {
    throw new RangeError('Mindestens zwei Samples erforderlich');
  }
  if (!values.every(Number.isFinite)) {
    throw new RangeError('Samples müssen endliche Zahlen sein');
  }
  const n = values.length;
  const meanDeg = values.reduce((sum, v) => sum + v, 0) / n;
  const variance = values.reduce((sum, v) => sum + (v - meanDeg) ** 2, 0) / (n - 1);
  return { n, meanDeg, stdDeg: Math.sqrt(variance) };
}

export function isStable(summary: SampleSummary, maxStdDeg = DEFAULT_MAX_SAMPLE_STD_DEG): boolean {
  return summary.stdDeg <= maxStdDeg;
}

export interface ReversalResult {
  /** Neigung der Anlagefläche in Normallage, bereits mit `pitchSign` korrigiert */
  angleDeg: number;
  /** Geräteversatz (Sensor-Nullpunkt plus Gehäusefehler) in Rohrichtung */
  offsetDeg: number;
}

/** Umschlagmessung: A in Normallage, B nach 180°-Drehung an derselben Stelle. */
export function reversal(firstDeg: number, secondDeg: number, pitchSign: 1 | -1 = 1): ReversalResult {
  if (!Number.isFinite(firstDeg) || !Number.isFinite(secondDeg)) {
    throw new RangeError('Ablesungen müssen endliche Zahlen sein');
  }
  return {
    angleDeg: (pitchSign * (firstDeg - secondDeg)) / 2,
    offsetDeg: (firstDeg + secondDeg) / 2,
  };
}

/** Einzelablesung mit kalibriertem Versatz korrigieren (ohne Umschlag). */
export function correctSingleReading(rawDeg: number, offsetDeg: number, pitchSign: 1 | -1): number {
  if (!Number.isFinite(rawDeg) || !Number.isFinite(offsetDeg)) {
    throw new RangeError('Ablesung und Versatz müssen endliche Zahlen sein');
  }
  return pitchSign * (rawDeg - offsetDeg);
}

/**
 * Richtungstest in Haltung `edge`: Nutzer kippt die Oberkante bewusst nach rechts
 * (vom Bildschirm aus gesehen). Steigt die Rohablesung, gilt die Standardkonvention.
 */
export function pitchSignFromDirectionTest(
  baselineDeg: number,
  tiltedAwayDeg: number,
  minChangeDeg = 3,
): 1 | -1 | null {
  const change = tiltedAwayDeg - baselineDeg;
  if (!Number.isFinite(change) || Math.abs(change) < minChangeDeg) {
    return null;
  }
  return change > 0 ? 1 : -1;
}

export interface DeviceCalibration {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  label: string;
  pitchSign: 1 | -1;
  edgeOffsetDeg: number;
  flatDownOffsetDeg: number | null;
  /** Größte beobachtete Sample-Streuung während der Kalibrierung */
  maxSampleStdDeg: number;
  /**
   * Vorzeichen der y-Achse bei aufrecht gehaltenem Gerät (1 = W3C-Konvention).
   * Damit lassen sich „Bildschirm unten“ und „Oberkante unten“ sicher erkennen.
   * Fehlt bei älteren Kalibrierungen.
   */
  gravitySign?: 1 | -1;
}

/** Welche lange Gerätekante (vom Bildschirm aus gesehen) am Lineal anliegt. */
export type ContactEdge = 'right' | 'left';

/**
 * Wandelt den Umschlag-Winkel der Haltung `edge` in die Neigung nach innen um.
 * Das Lineal liegt in der Radebene, das Fahrzeug liegt hinter dem Lineal, also auf der
 * Seite der anliegenden Kante. Kippung zur anliegenden Kante = Radoberseite nach innen.
 */
export function inwardTiltFromEdgeAngle(edgeAngleDeg: number, contactEdge: ContactEdge): number {
  if (!Number.isFinite(edgeAngleDeg)) {
    throw new RangeError('Winkel muss endlich sein');
  }
  return contactEdge === 'right' ? edgeAngleDeg : -edgeAngleDeg;
}

export interface RepetitionSummary {
  n: number;
  meanDeg: number;
  stdDeg: number | null;
  minDeg: number;
  maxDeg: number;
}

/** Wiederholmessungen zusammenfassen; Streuung erst ab zwei Wiederholungen. */
export function combineRepetitions(values: readonly number[]): RepetitionSummary {
  if (values.length === 0 || !values.every(Number.isFinite)) {
    throw new RangeError('Mindestens eine endliche Wiederholung erforderlich');
  }
  const n = values.length;
  const meanDeg = values.reduce((sum, v) => sum + v, 0) / n;
  const stdDeg =
    n < 2 ? null : Math.sqrt(values.reduce((sum, v) => sum + (v - meanDeg) ** 2, 0) / (n - 1));
  return { n, meanDeg, stdDeg, minDeg: Math.min(...values), maxDeg: Math.max(...values) };
}

export interface CamberInput {
  /**
   * Neigung der Radebene gegen die Schwerkraft-Senkrechte je Wiederholung.
   * Positiv = Radoberseite zur Fahrzeugmitte geneigt.
   */
  wheelTopInwardDeg: readonly number[];
  /**
   * Bodenanstieg quer zum Fahrzeug an der Radaufstandsfläche, positiv = Boden steigt zum
   * Fahrzeug hin an. null = nicht gemessen.
   */
  groundRiseTowardVehicleDeg: number | null;
  calibrationId?: string;
}

/**
 * Sturz relativ zur Bodennormalen: camber = −(wheelTopInward + groundRise).
 * Negativ = Radoberseite nach innen (CLAUDE.md, 7.1).
 *
 * Die Unsicherheit beschreibt nur die Spannweite der Wiederholungen, keine
 * validierte Messgenauigkeit. Unsicherheit der Bodenmessung ist nicht enthalten.
 */
export function camberFromInclinometer(input: CamberInput): Measurement {
  const reps = combineRepetitions(input.wheelTopInwardDeg);
  const ground = input.groundRiseTowardVehicleDeg;
  if (ground !== null && !Number.isFinite(ground)) {
    throw new RangeError('Bodenneigung muss endlich oder null sein');
  }
  const groundValue = ground ?? 0;
  const value = -(reps.meanDeg + groundValue);

  const notes: string[] = [
    `Kontakt-Neigungsmesser, Umschlagmessung, ${reps.n} Wiederholung(en).`,
    'Genauigkeit des Smartphone-Sensors nicht validiert.',
  ];
  if (ground === null) {
    notes.push('Bodenneigung nicht gemessen: Wert bezieht sich auf die Schwerkraft-Senkrechte.');
  }

  const measurement: Measurement = {
    value,
    unit: 'deg',
    source: 'measured',
    status: ground === null || reps.n < 2 ? 'uncertain' : 'estimated',
    uncertainty:
      reps.n < 2
        ? null
        : {
            lower: -(reps.maxDeg + groundValue),
            upper: -(reps.minDeg + groundValue),
            method: 'range_of_repetitions',
          },
    evidenceIds: [],
    notes: notes.join(' '),
  };
  if (input.calibrationId !== undefined) {
    measurement.calibrationId = input.calibrationId;
  }
  return measurement;
}
