import { useState } from 'react';
import {
  reversal,
  type Posture,
  type ReversalResult,
  type SampleSummary,
} from '../../domain/inclinometer/inclinometer';
import type { CaptureResult, DeviceMotion } from './useDeviceMotion';

export interface ReversalCapture {
  first: SampleSummary;
  second: SampleSummary;
  result: ReversalResult;
}

interface Props {
  motion: DeviceMotion;
  posture: Posture;
  pitchSign: 1 | -1;
  firstInstruction: string;
  secondInstruction: string;
  onDone: (capture: ReversalCapture) => void;
  disabled?: boolean;
}

type Phase = 'first' | 'capturing_first' | 'second' | 'capturing_second';

export function describeCaptureFailure(result: Extract<CaptureResult, { ok: false }>): string {
  switch (result.reason) {
    case 'no_data':
      return 'Der Sensor liefert keine Daten.';
    case 'orientation':
      return 'Haltung passt nicht zur Anweisung oder das Gerät wurde bewegt. Bitte erneut.';
    case 'unstable':
      return `Zu unruhig (Streuung ${result.summary?.stdDeg.toFixed(2) ?? '?'}°). Gerät fester anlegen und erneut.`;
  }
}

/** Geführte Umschlagmessung: zwei Ablesungen, dazwischen 180°-Drehung. */
export function ReversalStep({ motion, posture, pitchSign, firstInstruction, secondInstruction, onDone, disabled }: Props) {
  const [phase, setPhase] = useState<Phase>('first');
  const [first, setFirst] = useState<SampleSummary | null>(null);
  const [message, setMessage] = useState('');

  const run = async () => {
    const isFirst = phase === 'first';
    setMessage('');
    setPhase(isFirst ? 'capturing_first' : 'capturing_second');
    const result = await motion.capture(posture);
    if (!result.ok) {
      setMessage(describeCaptureFailure(result));
      setPhase(isFirst ? 'first' : 'second');
      return;
    }
    if (isFirst) {
      setFirst(result.summary);
      setPhase('second');
      return;
    }
    if (!first) return;
    onDone({ first, second: result.summary, result: reversal(first.meanDeg, result.summary.meanDeg, pitchSign) });
    setFirst(null);
    setPhase('first');
  };

  const capturing = phase === 'capturing_first' || phase === 'capturing_second';
  const instruction = phase === 'first' || phase === 'capturing_first' ? firstInstruction : secondInstruction;

  return (
    <div className="step">
      <p>
        <strong>{phase === 'first' || phase === 'capturing_first' ? 'Lage A' : 'Lage B'}:</strong> {instruction}
      </p>
      <button type="button" onClick={run} disabled={disabled || capturing || motion.state !== 'active'}>
        {capturing ? 'Ruhig halten …' : 'Antippen, dann anlegen und ruhig halten'}
      </button>
      {first && phase !== 'first' && (
        <p className="hint">Lage A: {first.meanDeg.toFixed(2)}° (Streuung {first.stdDeg.toFixed(2)}°)</p>
      )}
      {phase === 'second' && (
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setFirst(null);
            setPhase('first');
          }}
        >
          Neu beginnen
        </button>
      )}
      {message && (
        <p role="alert" className="error">
          {message}
        </p>
      )}
    </div>
  );
}
