/**
 * Erkennt, wann das Gerät nach dem Antippen in der verlangten Messhaltung liegt und
 * zur Ruhe gekommen ist. Reine Logik ohne Browser-Abhängigkeit; die Samples liefert
 * der Sensor-Adapter.
 */
import { readAngle, type GravityVector, type Posture } from './inclinometer';

export interface PlacementOptions {
  posture: Posture;
  /**
   * Das Gerät muss nach dem Antippen erst bewegt werden (z. B. Umschlaglage),
   * bevor eine ruhige Lage akzeptiert wird.
   */
  requireMovement: boolean;
  /** Erwartetes Vorzeichen der Hauptachse (y bei `edge`, z bei `flat_down`); null = egal */
  expectedMainSign: 1 | -1 | null;
  /** Wie lange die Lage ruhig sein muss */
  stableMs?: number;
  /** Maximale Winkeländerung zwischen zwei Samples, die noch als ruhig gilt */
  maxJitterDeg?: number;
  /** Drehrate, ab der eine Bewegung erkannt wird */
  movementRotationDegS?: number;
  /** Richtungsänderung der Schwerkraft, ab der eine Bewegung erkannt wird */
  movementGravityDeg?: number;
  /** Maximale Drehrate in Ruhe */
  maxStillRotationDegS?: number;
  /** Ohne Gyroskop gilt die Bewegung nach dieser Zeit als erfolgt */
  noGyroMovementFallbackMs?: number;
}

export interface PlacementSample {
  g: GravityVector;
  /** Betrag der Drehrate in °/s; null, wenn das Gerät keine liefert */
  rotationDegS: number | null;
  timeMs: number;
}

export function mainAxisSign(posture: Posture, g: GravityVector): 1 | -1 | 0 {
  const v = posture === 'edge' ? g.y : g.z;
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

function angleBetweenDeg(a: GravityVector, b: GravityVector): number {
  const dot = a.x * b.x + a.y * b.y + a.z * b.z;
  const norm = Math.hypot(a.x, a.y, a.z) * Math.hypot(b.x, b.y, b.z);
  if (norm === 0) return 0;
  return (Math.acos(Math.min(1, Math.max(-1, dot / norm))) * 180) / Math.PI;
}

export interface PlacementTracker {
  /** Neues Sample verarbeiten; true, sobald die Lage stimmt und ruhig ist */
  update(sample: PlacementSample): boolean;
  /** Bewegung wurde (falls verlangt) erkannt */
  readonly moved: boolean;
}

export function createPlacementTracker(options: PlacementOptions, startTimeMs: number): PlacementTracker {
  const stableMs = options.stableMs ?? 800;
  const maxJitterDeg = options.maxJitterDeg ?? 0.3;
  const movementRotationDegS = options.movementRotationDegS ?? 25;
  const movementGravityDeg = options.movementGravityDeg ?? 10;
  const maxStillRotationDegS = options.maxStillRotationDegS ?? 5;
  const fallbackMs = options.noGyroMovementFallbackMs ?? 3000;

  let moved = !options.requireMovement;
  let startG: GravityVector | null = null;
  let gyroSeen = false;
  let stableSince: number | null = null;
  let lastAngle: number | null = null;

  return {
    get moved() {
      return moved;
    },
    update(sample) {
      if (sample.rotationDegS !== null) gyroSeen = true;
      startG ??= sample.g;

      if (!moved) {
        const rotated = sample.rotationDegS !== null && sample.rotationDegS > movementRotationDegS;
        const tilted = angleBetweenDeg(startG, sample.g) > movementGravityDeg;
        const fallback = !gyroSeen && sample.timeMs - startTimeMs >= fallbackMs;
        if (rotated || tilted || fallback) {
          moved = true;
        } else {
          return false;
        }
      }

      const reading = readAngle(options.posture, sample.g);
      const signOk =
        options.expectedMainSign === null || mainAxisSign(options.posture, sample.g) === options.expectedMainSign;
      const still = sample.rotationDegS === null || sample.rotationDegS <= maxStillRotationDegS;

      if (!reading.ok || !signOk || !still) {
        stableSince = null;
        lastAngle = null;
        return false;
      }
      if (lastAngle !== null && Math.abs(reading.angleDeg - lastAngle) <= maxJitterDeg) {
        stableSince ??= sample.timeMs;
      } else {
        stableSince = null;
      }
      lastAngle = reading.angleDeg;
      return stableSince !== null && sample.timeMs - stableSince >= stableMs;
    },
  };
}
