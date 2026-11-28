import { describe, expect, it } from 'vitest';
import { STANDARD_GRAVITY, type GravityVector } from '../../src/domain/inclinometer/inclinometer';
import { createPlacementTracker, mainAxisSign } from '../../src/domain/inclinometer/placement';

const g = STANDARD_GRAVITY;
const upright: GravityVector = { x: 0, y: g, z: 0 };
const upsideDown: GravityVector = { x: 0, y: -g, z: 0 };
const faceDown: GravityVector = { x: 0, y: 0, z: -g };

/** Samples im 100-ms-Takt füttern; liefert den Zeitpunkt, an dem die Lage akzeptiert wurde. */
function feed(
  tracker: ReturnType<typeof createPlacementTracker>,
  samples: Array<{ g: GravityVector; rot?: number | null }>,
): number | null {
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (!s) continue;
    if (tracker.update({ g: s.g, rotationDegS: s.rot === undefined ? 0 : s.rot, timeMs: i * 100 })) return i * 100;
  }
  return null;
}

const repeat = <T,>(item: T, n: number): T[] => Array.from({ length: n }, () => item);

describe('Platzierungserkennung', () => {
  it('akzeptiert eine ruhige, passende Lage nach der Ruhezeit', () => {
    const t = createPlacementTracker({ posture: 'edge', requireMovement: false, expectedMainSign: null }, 0);
    expect(feed(t, repeat({ g: upright }, 20))).toBe(900);
  });

  it('lehnt falsche Haltung und falsches Vorzeichen ab', () => {
    const wrongPosture = createPlacementTracker({ posture: 'edge', requireMovement: false, expectedMainSign: null }, 0);
    expect(feed(wrongPosture, repeat({ g: faceDown }, 30))).toBeNull();
    const wrongSign = createPlacementTracker({ posture: 'edge', requireMovement: false, expectedMainSign: -1 }, 0);
    expect(feed(wrongSign, repeat({ g: upright }, 30))).toBeNull();
    const rightSign = createPlacementTracker({ posture: 'edge', requireMovement: false, expectedMainSign: -1 }, 0);
    expect(feed(rightSign, repeat({ g: upsideDown }, 30))).not.toBeNull();
  });

  it('Unruhe setzt die Ruhezeit zurück', () => {
    const t = createPlacementTracker({ posture: 'edge', requireMovement: false, expectedMainSign: null }, 0);
    const tilted: GravityVector = { x: -g * Math.sin(0.05), y: g * Math.cos(0.05), z: 0 };
    const samples = [...repeat({ g: upright }, 5), { g: tilted }, ...repeat({ g: upright }, 15)];
    expect(feed(t, samples)).toBe(1500);
  });

  it('verlangt bei Umschlaglage erst eine Bewegung (Gyroskop)', () => {
    const t = createPlacementTracker({ posture: 'flat_down', requireMovement: true, expectedMainSign: null }, 0);
    expect(feed(t, repeat({ g: faceDown }, 20))).toBeNull();
    const t2 = createPlacementTracker({ posture: 'flat_down', requireMovement: true, expectedMainSign: null }, 0);
    const samples = [...repeat({ g: faceDown }, 3), { g: faceDown, rot: 90 }, ...repeat({ g: faceDown }, 15)];
    expect(feed(t2, samples)).toBe(1300);
  });

  it('ohne Gyroskop gilt die Bewegung nach der Rückfallzeit als erfolgt', () => {
    const t = createPlacementTracker({ posture: 'flat_down', requireMovement: true, expectedMainSign: null }, 0);
    expect(feed(t, repeat({ g: faceDown, rot: null }, 45))).toBe(3900);
  });

  it('bestimmt das Vorzeichen der Hauptachse', () => {
    expect(mainAxisSign('edge', upright)).toBe(1);
    expect(mainAxisSign('edge', upsideDown)).toBe(-1);
    expect(mainAxisSign('flat_down', faceDown)).toBe(-1);
  });
});
