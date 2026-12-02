import { useState, type ComponentType, type ReactNode } from 'react';
import { ActionDock } from '../../components/ActionDock';
import {
  reversal,
  type Posture,
  type ReversalResult,
  type SampleSummary,
} from '../../domain/inclinometer/inclinometer';
import { feedback } from './feedback';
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
  /** Zusätzliche Aktion in der Leiste über dem Messknopf, z. B. „Weiter zum Ergebnis“ */
  dockExtra?: ReactNode;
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
  dockExtra,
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
    // Freigabe und Messung in einem Tipp: Töne und Sensor müssen in der Nutzeraktion starten
    feedback.unlock();
    if (motion.state !== 'active' && !(await motion.start())) {
      setMessage('Der Bewegungssensor ist nicht freigegeben oder liefert keine Daten.');
      return;
    }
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
      : guided.phase === 'measuring'
        ? 'Messung läuft – nicht bewegen.'
        : '';
  const Illustration = isFirst ? FirstIllustration : SecondIllustration;

  return (
    <div className="step">
      {Illustration && (
        <div
          className={`illustration${guided.phase === 'countdown' || guided.phase === 'measuring' ? ' illustration-busy' : ''}`}
        >
          <Illustration />
        </div>
      )}
      <p className="step-instruction">
        <strong>{isFirst ? 'Lage A' : 'Lage B'}:</strong> {isFirst ? firstInstruction : secondInstruction}
      </p>
      {first && !busy && (
        <p className="hint">
          Lage A gemessen ({first.meanDeg.toFixed(2)}°, Streuung {first.stdDeg.toFixed(2)}°).{' '}
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setFirst(null);
              setMessage('');
            }}
          >
            Lage A wiederholen
          </button>
        </p>
      )}
      {message && (
        <p role="alert" className="error">
          {message}
        </p>
      )}

      <ActionDock>
        {dockExtra && !busy && <div className="action-dock-extra">{dockExtra}</div>}
        <p className="status-line" aria-live="polite">
          {guided.phase === 'countdown' ? <span className="countdown-inline">{guided.count}</span> : status}
        </p>
        <button
          type="button"
          className="primary-action"
          onClick={busy ? (guided.phase === 'measuring' ? undefined : guided.cancel) : () => void run()}
          disabled={
            disabled ||
            motion.state === 'unsupported' ||
            motion.state === 'denied' ||
            motion.state === 'requesting' ||
            guided.phase === 'measuring'
          }
        >
          {label}
        </button>
      </ActionDock>
    </div>
  );
}
