import { useCallback, useEffect, useRef, useState } from 'react';
import { pitchSignFromDirectionTest, readAngle } from '../../domain/inclinometer/inclinometer';
import { mainAxisSign } from '../../domain/inclinometer/placement';
import { feedback } from './feedback';
import type { DeviceMotion } from './useDeviceMotion';

export type DirectionResult =
  | { ok: true; pitchSign: 1 | -1; gravitySign: 1 | -1; baselineDeg: number }
  | { ok: false; reason: 'not_upright' | 'timeout' | 'cancelled' };

/** Ab dieser Kippung gilt die Richtung als erkannt */
export const DIRECTION_THRESHOLD_DEG = 8;
const TIMEOUT_MS = 20_000;
const POLL_MS = 50;
const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Richtungstest ohne Stillhalten: Ausgangslage beim Antippen kurz mitteln, dann live
 * beobachten, bis die Oberkante deutlich gekippt wird. Freihändig gut machbar.
 */
export function useDirectionTest(motion: DeviceMotion) {
  const { getLatest } = motion;
  const [watching, setWatching] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);
  const runId = useRef(0);

  useEffect(
    () => () => {
      runId.current += 1;
    },
    [],
  );

  const cancel = useCallback(() => {
    runId.current += 1;
    setWatching(false);
  }, []);

  const run = useCallback(async (): Promise<DirectionResult> => {
    const id = ++runId.current;
    const alive = () => runId.current === id;
    feedback.unlock();
    setTiltDeg(0);

    // Ausgangslage: kurz mitteln, Ruhe ist nicht nötig
    const angles: number[] = [];
    let gravitySign: 1 | -1 | 0 = 0;
    for (let i = 0; i < 6; i++) {
      const g = getLatest().g;
      if (g) {
        const r = readAngle('edge', g);
        if (r.ok) {
          angles.push(r.angleDeg);
          gravitySign = mainAxisSign('edge', g);
        }
      }
      await sleep(POLL_MS);
      if (!alive()) return { ok: false, reason: 'cancelled' };
    }
    if (angles.length < 3 || gravitySign === 0) {
      feedback.error();
      return { ok: false, reason: 'not_upright' };
    }
    const baselineDeg = angles.reduce((a, b) => a + b, 0) / angles.length;

    feedback.placed();
    setWatching(true);
    const started = performance.now();
    while (performance.now() - started < TIMEOUT_MS) {
      await sleep(POLL_MS);
      if (!alive()) return { ok: false, reason: 'cancelled' };
      const g = getLatest().g;
      if (!g) continue;
      const r = readAngle('edge', g);
      if (!r.ok) continue;
      setTiltDeg(r.angleDeg - baselineDeg);
      const pitchSign = pitchSignFromDirectionTest(baselineDeg, r.angleDeg, DIRECTION_THRESHOLD_DEG);
      if (pitchSign !== null) {
        setWatching(false);
        feedback.done();
        return { ok: true, pitchSign, gravitySign, baselineDeg };
      }
    }
    setWatching(false);
    feedback.error();
    return { ok: false, reason: 'timeout' };
  }, [getLatest]);

  return { watching, tiltDeg, run, cancel };
}
