import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MAX_SAMPLE_STD_DEG,
  readAngle,
  summarizeSamples,
  type GravityVector,
  type Posture,
  type SampleSummary,
} from '../../domain/inclinometer/inclinometer';

export type MotionState = 'unsupported' | 'idle' | 'requesting' | 'active' | 'no_data' | 'denied';

export type CaptureResult =
  | { ok: true; summary: SampleSummary }
  | { ok: false; reason: 'no_data' | 'orientation' | 'unstable'; summary?: SampleSummary };

/** iOS 13+ verlangt eine Erlaubnis per Nutzeraktion; nicht in den DOM-Typen enthalten. */
interface DeviceMotionEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export interface CaptureOptions {
  settleMs?: number;
  durationMs?: number;
  maxStdDeg?: number;
}

/**
 * Bewegungssensor-Anbindung per Capability Detection (CLAUDE.md, 9.1).
 * Liefert den Schwerkraftvektor und nimmt Ablesungsserien auf.
 */
export function useDeviceMotion() {
  const [state, setState] = useState<MotionState>(() =>
    typeof window !== 'undefined' && 'DeviceMotionEvent' in window ? 'idle' : 'unsupported',
  );
  const [live, setLive] = useState<GravityVector | null>(null);
  const latest = useRef<GravityVector | null>(null);
  const latestRotation = useRef<number | null>(null);
  const collector = useRef<GravityVector[] | null>(null);
  const listening = useRef(false);

  const onMotion = useCallback((event: DeviceMotionEvent) => {
    const a = event.accelerationIncludingGravity;
    if (!a || a.x === null || a.y === null || a.z === null) return;
    const v = { x: a.x, y: a.y, z: a.z };
    latest.current = v;
    const r = event.rotationRate;
    if (r && (r.alpha !== null || r.beta !== null || r.gamma !== null)) {
      latestRotation.current = Math.hypot(r.alpha ?? 0, r.beta ?? 0, r.gamma ?? 0);
    }
    collector.current?.push(v);
  }, []);

  useEffect(() => {
    if (state !== 'active') return;
    const timer = window.setInterval(() => setLive(latest.current), 150);
    return () => window.clearInterval(timer);
  }, [state]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const listen = useCallback(() => {
    if (listening.current) return;
    window.addEventListener('devicemotion', onMotion);
    listening.current = true;
  }, [onMotion]);

  useEffect(
    () => () => {
      window.removeEventListener('devicemotion', onMotion);
      listening.current = false;
    },
    [onMotion],
  );

  /** Wartet bis zu `timeoutMs` auf das erste Datenpaket. */
  const waitForData = useCallback(async (timeoutMs: number) => {
    const started = performance.now();
    while (!latest.current && performance.now() - started < timeoutMs) {
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    }
    return latest.current !== null;
  }, []);

  /**
   * Stille Prüfung beim Start: Liefert der Sensor schon Daten (Android, oder iOS hat die Freigabe
   * dieser Seite noch gespeichert), ist er ohne Nachfrage aktiv. Sonst bleibt er „idle“, und die
   * Freigabe wird beim ersten Tipp auf eine Messung angefragt.
   */
  useEffect(() => {
    if (stateRef.current !== 'idle') return;
    listen();
    let cancelled = false;
    void waitForData(1000).then((hasData) => {
      if (!cancelled && hasData && stateRef.current === 'idle') setState('active');
    });
    return () => {
      cancelled = true;
    };
  }, [listen, waitForData]);

  /**
   * Sensor aktivieren; muss aus einer Nutzeraktion heraus aufgerufen werden (iOS-Freigabe).
   * Liefert true, sobald Daten fließen. Ist der Sensor schon aktiv, passiert nichts.
   */
  const start = useCallback(async (): Promise<boolean> => {
    const current = stateRef.current;
    if (current === 'active') return true;
    if (current === 'unsupported' || current === 'requesting') return false;
    setState('requesting');
    const ctor = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    if (typeof ctor.requestPermission === 'function') {
      try {
        // Erster await in der Nutzeraktion: Safari zeigt den Dialog nur dann
        const answer = await ctor.requestPermission();
        if (answer !== 'granted') {
          setState('denied');
          return false;
        }
      } catch {
        setState('denied');
        return false;
      }
    }
    listen();
    const hasData = await waitForData(1500);
    setState(hasData ? 'active' : 'no_data');
    return hasData;
  }, [listen, waitForData]);

  const capture = useCallback(
    async (posture: Posture, options: CaptureOptions = {}): Promise<CaptureResult> => {
      const { settleMs = 1500, durationMs = 1500, maxStdDeg = DEFAULT_MAX_SAMPLE_STD_DEG } = options;
      await new Promise((resolve) => window.setTimeout(resolve, settleMs));
      collector.current = [];
      await new Promise((resolve) => window.setTimeout(resolve, durationMs));
      const vectors = collector.current;
      collector.current = null;

      if (vectors.length < 5) return { ok: false, reason: 'no_data' };
      const angles: number[] = [];
      for (const v of vectors) {
        const r = readAngle(posture, v);
        if (r.ok) angles.push(r.angleDeg);
      }
      // Mehr als 10 % verworfene Samples: Haltung falsch oder Gerät bewegt
      if (angles.length < 5 || angles.length < vectors.length * 0.9) {
        return { ok: false, reason: 'orientation' };
      }
      const summary = summarizeSamples(angles);
      if (summary.stdDeg > maxStdDeg) return { ok: false, reason: 'unstable', summary };
      return { ok: true, summary };
    },
    [],
  );

  /** Letzter Schwerkraftvektor und Drehrate (°/s, null ohne Gyroskop) */
  const getLatest = useCallback(
    () => ({ g: latest.current, rotationDegS: latestRotation.current }),
    [],
  );

  return { state, live, start, capture, getLatest };
}

export type DeviceMotion = ReturnType<typeof useDeviceMotion>;
