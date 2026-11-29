import { useState, type ComponentType } from 'react';
import {
  reversal,
  type Posture,
  type ReversalResult,
  type SampleSummary,
} from '../../domain/inclinometer/inclinometer';
import type { DeviceMotion } from './useDeviceMotion';
import { describeGuidedFailure, useGuidedCapture } from './useGuidedCapture';

export interface ReversalCapture {
  first: SampleSummary;
  second: SampleSummary;
  result: ReversalResult;
}

interface Props {
  motion: DeviceMotion;
  posture: Posture;
  pitchSign: 1 | -1;
  /** Aus der Gerätekalibrierung; null bei älteren Kalibrierungen (keine Lageprüfung) */
  gravitySign: 1 | -1 | null;
  firstInstruction: string;
  secondInstruction: string;
  onDone: (capture: ReversalCapture) => void;
  disabled?: boolean;
  /** Anleitungsgrafiken für Lage A und B */
  firstIllustration?: ComponentType | undefined;
  secondIllustration?: ComponentType | undefined;
}

/**
 * Geführte Umschlagmessung: zwei Ablesungen, dazwischen 180°-Drehung.
 * Nach dem Antippen wartet die Messung auf die richtige, ruhige Lage und zählt von 3 herunter.
 */
export function ReversalStep({
  motion,
  posture,
  pitchSign,
  gravitySign,
  firstInstruction,
  secondInstruction,
  onDone,
  disabled,
  firstIllustration: FirstIllustration,
  secondIllustration: SecondIllustration,
}: Props) {
  const guided = useGuidedCapture(motion);
  const [first, setFirst] = useState<SampleSummary | null>(null);
  const [message, setMessage] = useState('');

  const isFirst = first === null;
  const opposite = gravitySign === null ? null : gravitySign === 1 ? -1 : 1;
  // edge: Lage A Oberkante oben, Lage B Oberkante unten; flat_down: Bildschirm unten
  const expectedMainSign = posture === 'edge' ? (isFirst ? gravitySign : opposite) : opposite;

  const run = async () => {
    setMessage('');
    const result = await guided.run({ posture, requireMovement: !isFirst, expectedMainSign });
    if (!result.ok) {
      if (result.reason !== 'cancelled') setMessage(describeGuidedFailure(result));
      return;
    }
    if (isFirst) {
      setFirst(result.summary);
      return;
    }
    onDone({ first, second: result.summary, result: reversal(first.meanDeg, result.summary.meanDeg, pitchSign) });
    setFirst(null);
  };

  const busy = guided.phase !== 'idle';
  const label =
    guided.phase === 'placing' || guided.phase === 'countdown'
      ? 'Abbrechen'
      : guided.phase === 'measuring'
        ? 'Messe …'
        : isFirst
          ? 'Lage A messen'
          : 'Lage B messen';
  const status =
    guided.phase === 'placing'
      ? 'Gerät in die Lage bringen und ruhig halten …'
      : guided.phase === 'countdown'
        ? ''
        : guided.phase === 'measuring'
          ? 'Messung läuft – nicht bewegen.'
          : '';

  return (
    <div className="step">
      {(isFirst ? FirstIllustration : SecondIllustration) && (
        <div className={`illustration${busy ? ' illustration-busy' : ''}`}>
          {isFirst && FirstIllustration && <FirstIllustration />}
          {!isFirst && SecondIllustration && <SecondIllustration />}
        </div>
      )}
      <p className="step-instruction">
        <strong>{isFirst ? 'Lage A' : 'Lage B'}:</strong> {isFirst ? firstInstruction : secondInstruction}
      </p>
      <button
        type="button"
        className="primary-action"
        onClick={busy ? (guided.phase === 'measuring' ? undefined : guided.cancel) : () => void run()}
        disabled={disabled || motion.state !== 'active' || guided.phase === 'measuring'}
      >
        {label}
      </button>
      <p className="status-line" aria-live="polite">
        {guided.phase === 'countdown' ? <span className="countdown-inline">{guided.count}</span> : status}
      </p>
      {first && !busy && (
        <p className="hint">
          Lage A: {first.meanDeg.toFixed(2)}° (Streuung {first.stdDeg.toFixed(2)}°){' '}
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setFirst(null);
              setMessage('');
            }}
          >
            Neu beginnen
          </button>
        </p>
      )}
      {message && (
        <p role="alert" className="error">
          {message}
        </p>
      )}
    </div>
  );
}
