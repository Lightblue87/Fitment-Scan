import { useCallback, useEffect, useRef, useState } from 'react';
import type { Posture } from '../../domain/inclinometer/inclinometer';
import { createPlacementTracker, mainAxisSign } from '../../domain/inclinometer/placement';
import { feedback } from './feedback';
import type { CaptureOptions, CaptureResult, DeviceMotion } from './useDeviceMotion';

export type GuidedPhase = 'idle' | 'placing' | 'countdown' | 'measuring';

export interface GuidedStep {
  posture: Posture;
  requireMovement: boolean;
  expectedMainSign: 1 | -1 | null;
  capture?: Omit<CaptureOptions, 'settleMs'>;
}

export type GuidedResult =
  | (Extract<CaptureResult, { ok: true }> & { mainSign: 1 | -1 | 0 })
  | Extract<CaptureResult, { ok: false }>
  | { ok: false; reason: 'timeout' | 'cancelled' };

export const COUNTDOWN_FROM = 3;
const POLL_MS = 100;
const PLACEMENT_TIMEOUT_MS = 45_000;
/** Winkeländerung während des Countdowns, ab der neu gewartet wird */
const COUNTDOWN_MAX_DRIFT_DEG = 0.6;

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/**
 * Ablauf nach dem Antippen: warten, bis das Gerät in der verlangten Lage ruhig liegt,
 * dann von 3 herunterzählen (mit Ton) und messen.
 */
export function useGuidedCapture(motion: DeviceMotion) {
  const { capture, getLatest } = motion;
  const [phase, setPhase] = useState<GuidedPhase>('idle');
  const [count, setCount] = useState(0);
  const runId = useRef(0);

  useEffect(
    () => () => {
      runId.current += 1;
    },
    [],
  );

  const cancel = useCallback(() => {
    runId.current += 1;
    setPhase('idle');
  }, []);

  const run = useCallback(
    async (step: GuidedStep): Promise<GuidedResult> => {
      const id = ++runId.current;
      const alive = () => runId.current === id;
      feedback.unlock();

      while (true) {
        // 1. Warten, bis die Lage stimmt und ruhig ist
        setPhase('placing');
        const startedAt = performance.now();
        const tracker = createPlacementTracker(step, startedAt);
        let placed = false;
        while (!placed) {
          if (!alive()) return { ok: false, reason: 'cancelled' };
          const now = performance.now();
          if (now - startedAt > PLACEMENT_TIMEOUT_MS) {
            setPhase('idle');
            feedback.error();
            return { ok: false, reason: 'timeout' };
          }
          const { g, rotationDegS } = getLatest();
          if (g) placed = tracker.update({ g, rotationDegS, timeMs: now });
          if (!placed) await sleep(POLL_MS);
        }
        feedback.placed();

        // 2. Countdown; bei Bewegung zurück zum Warten
        setPhase('countdown');
        const reference = getLatest().g;
        let disturbed = false;
        for (let n = COUNTDOWN_FROM; n > 0 && !disturbed; n--) {
          setCount(n);
          feedback.tick();
          for (let i = 0; i < 1000 / POLL_MS; i++) {
            await sleep(POLL_MS);
            if (!alive()) return { ok: false, reason: 'cancelled' };
            const g = getLatest().g;
            if (reference && g) {
              const dot = reference.x * g.x + reference.y * g.y + reference.z * g.z;
              const norm = Math.hypot(reference.x, reference.y, reference.z) * Math.hypot(g.x, g.y, g.z);
              const drift = (Math.acos(Math.min(1, Math.max(-1, dot / norm))) * 180) / Math.PI;
              if (drift > COUNTDOWN_MAX_DRIFT_DEG) {
                disturbed = true;
                break;
              }
            }
          }
        }
        if (disturbed) {
          feedback.error();
          continue;
        }

        // 3. Messen
        setPhase('measuring');
        feedback.measuring();
        const result = await capture(step.posture, { ...step.capture, settleMs: 0 });
        if (!alive()) return { ok: false, reason: 'cancelled' };
        setPhase('idle');
        if (!result.ok) {
          feedback.error();
          return result;
        }
        feedback.done();
        const g = getLatest().g;
        return { ...result, mainSign: g ? mainAxisSign(step.posture, g) : 0 };
      }
    },
    [capture, getLatest],
  );

  return { phase, count, run, cancel };
}

export function describeGuidedFailure(result: Extract<GuidedResult, { ok: false }>): string {
  switch (result.reason) {
    case 'no_data':
      return 'Der Sensor liefert keine Daten.';
    case 'orientation':
      return 'Während der Messung stimmte die Lage nicht oder das Gerät wurde bewegt. Bitte erneut.';
    case 'unstable':
      return `Zu unruhig (Streuung ${result.summary?.stdDeg.toFixed(2) ?? '?'}°). Gerät fester anlegen und erneut.`;
    case 'timeout':
      return 'Die verlangte Lage wurde nicht erkannt. Bitte Anleitung prüfen und erneut tippen.';
    case 'cancelled':
      return 'Abgebrochen.';
  }
}
