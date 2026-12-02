import { useEffect, useState, type ComponentType } from 'react';
import { reversal, type DeviceCalibration } from '../../domain/inclinometer/inclinometer';
import { newId } from '../../storage/inclinometerStore';
import {
  DirectionTiltIllustration,
  EdgeAIllustration,
  EdgeBIllustration,
  FlatAIllustration,
  FlatBIllustration,
} from './illustrations';
import { ArrowLeftIcon, CloseIcon } from '../../components/Icons';
import { TorchToggle } from './TorchToggle';
import { feedback } from './feedback';
import type { DeviceMotion } from './useDeviceMotion';
import { DIRECTION_THRESHOLD_DEG, useDirectionTest } from './useDirectionTest';
import { describeGuidedFailure, useGuidedCapture, type GuidedStep } from './useGuidedCapture';

type StepId = 'direction' | 'edge_a' | 'edge_b' | 'flat_a' | 'flat_b';

interface StepDef {
  id: StepId;
  title: string;
  text: string;
  Illustration: ComponentType;
}

const STEPS: readonly StepDef[] = [
  {
    id: 'direction',
    title: 'Nach rechts kippen',
    text: 'iPhone hochkant vor dir halten, Bildschirm zu dir. „Kalibrieren“ tippen, dann die Oberkante zügig etwa 15° nach rechts kippen. Stillhalten ist nicht nötig.',
    Illustration: DirectionTiltIllustration,
  },
  {
    id: 'edge_a',
    title: 'Seitenkante anlegen',
    text: 'Lege die rechte Längskante an eine feste, senkrechte Kante, z. B. Türrahmen oder Schrankseite. Oberkante oben, Bildschirm zu dir, ohne Hülle. Tasten dürfen nicht anliegen. Dann „Kalibrieren“ tippen und ruhig andrücken.',
    Illustration: EdgeAIllustration,
  },
  {
    id: 'edge_b',
    title: 'Um 180° drehen',
    text: 'Tippe auf „Kalibrieren“. Drehe das iPhone dann um 180° über die Querachse: dieselbe Gehäusekante bleibt am Rahmen, die Oberkante zeigt nach unten, du schaust auf die Rückseite. Sobald es ruhig anliegt, zählt die App herunter und misst – achte auf Töne bzw. Blitz.',
    Illustration: EdgeBIllustration,
  },
  {
    id: 'flat_a',
    title: 'Bildschirm nach unten ablegen',
    text: 'Markiere auf einer festen, ebenen Fläche eine Stelle, z. B. mit zwei Klebestreifen an den Ecken. Tippe auf „Kalibrieren“ und lege das iPhone mit dem Bildschirm nach unten genau dort ab.',
    Illustration: FlatAIllustration,
  },
  {
    id: 'flat_b',
    title: 'Drehen und wieder ablegen',
    text: 'Tippe auf „Kalibrieren“, drehe das iPhone um 180° und lege es wieder genau zwischen die Markierungen, Bildschirm nach unten.',
    Illustration: FlatBIllustration,
  },
];

interface Readings {
  base?: number;
  gravitySign?: 1 | -1;
  pitchSign?: 1 | -1;
  edgeA?: number;
  edgeB?: number;
  flatA?: number;
  flatB?: number;
  maxStd: number;
}

function guidedStepFor(id: StepId, gravitySign: 1 | -1 | null): GuidedStep {
  const opposite = gravitySign === null ? null : gravitySign === 1 ? -1 : 1;
  switch (id) {
    case 'direction':
      // Wird über useDirectionTest erledigt, nicht über die Ruhe-Messung
      return { posture: 'edge', requireMovement: false, expectedMainSign: null };
    case 'edge_a':
      return { posture: 'edge', requireMovement: false, expectedMainSign: gravitySign };
    case 'edge_b':
      return { posture: 'edge', requireMovement: true, expectedMainSign: opposite };
    case 'flat_a':
      return { posture: 'flat_down', requireMovement: false, expectedMainSign: opposite };
    case 'flat_b':
      return { posture: 'flat_down', requireMovement: true, expectedMainSign: opposite };
  }
}

interface Props {
  motion: DeviceMotion;
  onSave: (calibration: DeviceCalibration) => void;
  onClose: () => void;
}

/** Geführte Gerätekalibrierung als Vollbild-Dialog. */
export function CalibrationWizard({ motion, onSave, onClose }: Props) {
  const guided = useGuidedCapture(motion);
  const direction = useDirectionTest(motion);
  const [leftOnce, setLeftOnce] = useState(false);
  const [index, setIndex] = useState(0);
  const [readings, setReadings] = useState<Readings>({ maxStd: 0 });
  const [message, setMessage] = useState('');

  const done = index >= STEPS.length;
  const step = STEPS[Math.min(index, STEPS.length - 1)] ?? STEPS[0];
  if (!step) throw new Error("Keine Kalibrierschritte definiert");
  const busy = guided.phase !== 'idle' || direction.watching;
  // Grafik nur abdunkeln, wenn nicht mehr positioniert wird (Countdown, Messung)
  const dim = guided.phase === 'countdown' || guided.phase === 'measuring';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /** Freigabe (falls nötig) und Messung in einem Tipp */
  const startStep = async () => {
    feedback.unlock();
    if (motion.state !== 'active' && !(await motion.start())) {
      setMessage('Der Bewegungssensor ist nicht freigegeben oder liefert keine Daten.');
      return;
    }
    await measure();
  };

  const testDirection = async () => {
    setMessage('');
    const result = await direction.run();
    if (!result.ok) {
      if (result.reason === 'not_upright') setMessage('Bitte das iPhone hochkant halten, Bildschirm zu dir, und erneut tippen.');
      if (result.reason === 'timeout') setMessage(`Keine Kippung erkannt. Oberkante deutlich (mehr als ${DIRECTION_THRESHOLD_DEG}°) nach rechts kippen.`);
      return;
    }
    // Kippung nach links ist fast immer ein Bedienfehler: erst bei zweimal hintereinander übernehmen
    if (result.pitchSign === -1 && !leftOnce) {
      setLeftOnce(true);
      setMessage('Das sah nach einer Kippung nach links aus. Bitte noch einmal tippen und nach rechts kippen.');
      return;
    }
    setLeftOnce(false);
    setReadings({ ...readings, base: result.baselineDeg, gravitySign: result.gravitySign, pitchSign: result.pitchSign });
    setIndex((i) => i + 1);
  };

  const measure = async () => {
    if (step.id === 'direction') return testDirection();
    setMessage('');
    const result = await guided.run(guidedStepFor(step.id, readings.gravitySign ?? null));
    if (!result.ok) {
      if (result.reason !== 'cancelled') setMessage(describeGuidedFailure(result));
      return;
    }
    const mean = result.summary.meanDeg;
    const next: Readings = { ...readings, maxStd: Math.max(readings.maxStd, result.summary.stdDeg) };
    switch (step.id) {
      case 'edge_a':
        next.edgeA = mean;
        break;
      case 'edge_b':
        next.edgeB = mean;
        break;
      case 'flat_a':
        next.flatA = mean;
        break;
      case 'flat_b':
        next.flatB = mean;
        break;
    }
    setReadings(next);
    setIndex((i) => i + 1);
  };

  const edge =
    readings.edgeA !== undefined && readings.edgeB !== undefined
      ? reversal(readings.edgeA, readings.edgeB, readings.pitchSign ?? 1)
      : null;
  const flat =
    readings.flatA !== undefined && readings.flatB !== undefined
      ? reversal(readings.flatA, readings.flatB, readings.pitchSign ?? 1)
      : null;

  const save = () => {
    if (!edge || readings.pitchSign === undefined) return;
    const calibration: DeviceCalibration = {
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      label: navigator.userAgent,
      pitchSign: readings.pitchSign,
      edgeOffsetDeg: edge.offsetDeg,
      flatDownOffsetDeg: flat?.offsetDeg ?? null,
      maxSampleStdDeg: readings.maxStd,
    };
    if (readings.gravitySign !== undefined) calibration.gravitySign = readings.gravitySign;
    onSave(calibration);
  };

  let buttonLabel: string;
  let onButton: (() => void) | null;
  if (motion.state === 'requesting') {
    buttonLabel = 'Warte auf Freigabe …';
    onButton = null;
  } else if (motion.state === 'unsupported' || motion.state === 'denied') {
    buttonLabel = 'Sensor nicht verfügbar';
    onButton = null;
  } else if (done) {
    buttonLabel = 'Kalibrierung speichern';
    onButton = save;
  } else if (direction.watching) {
    buttonLabel = 'Abbrechen';
    onButton = direction.cancel;
  } else if (guided.phase === 'placing' || guided.phase === 'countdown') {
    buttonLabel = 'Abbrechen';
    onButton = guided.cancel;
  } else if (guided.phase === 'measuring') {
    buttonLabel = 'Messe …';
    onButton = null;
  } else {
    buttonLabel = message ? 'Erneut kalibrieren' : 'Kalibrieren';
    onButton = () => void startStep();
  }

  const status = direction.watching
    ? `Jetzt nach rechts kippen … ${Math.abs(direction.tiltDeg).toFixed(0)}° von ${DIRECTION_THRESHOLD_DEG}°`
    : guided.phase === 'placing'
      ? 'Bring das Gerät in die gezeigte Lage und halte es ruhig …'
      : guided.phase === 'countdown'
        ? 'Ruhig halten …'
        : guided.phase === 'measuring'
          ? 'Messung läuft – nicht bewegen.'
          : '';

  const Illustration = step.Illustration;

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="calibration-title">
        <header className="modal-header">
          <button
            type="button"
            className="icon-button"
            aria-label="Vorheriger Schritt"
            disabled={index === 0 || busy}
            onClick={() => {
              setMessage('');
              setIndex((i) => i - 1);
            }}
          >
            <ArrowLeftIcon />
          </button>
          <span>{done ? 'Kalibrierung abgeschlossen' : `Kalibrierung · Schritt ${index + 1} von ${STEPS.length}`}</span>
          <button type="button" className="icon-button" aria-label="Kalibrierung schließen" onClick={onClose}>
            <CloseIcon />
          </button>
        </header>
        <div className="progress" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.id} className={i < index ? 'progress-done' : i === index ? 'progress-current' : ''} />
          ))}
        </div>

        <div className="modal-body">
          {done ? (
            <>
              <h2 id="calibration-title">Fertig</h2>
              <ul className="caps">
                <li>
                  <span>Richtung</span>
                  <strong>{readings.pitchSign === -1 ? 'umgekehrt' : 'Standard'}</strong>
                </li>
                <li>
                  <span>Versatz Seitenkante</span>
                  <strong>{edge ? `${edge.offsetDeg.toFixed(2)}°` : '–'}</strong>
                </li>
                <li>
                  <span>Versatz Bildschirm unten</span>
                  <strong>{flat ? `${flat.offsetDeg.toFixed(2)}°` : '–'}</strong>
                </li>
                <li>
                  <span>Größte Streuung</span>
                  <strong>{readings.maxStd.toFixed(2)}°</strong>
                </li>
              </ul>
              <p className="hint">
                Kontrolle: Neigung der Anlagekante {edge ? `${edge.angleDeg.toFixed(2)}°` : '–'}, der Ablagefläche{' '}
                {flat ? `${flat.angleDeg.toFixed(2)}°` : '–'}. Diese Werte gehören zu Türrahmen und Tisch, nicht zum Gerät.
              </p>
            </>
          ) : (
            <>
              <div className={`illustration${dim ? ' illustration-busy' : ''}`}>
                <Illustration />
                {guided.phase === 'countdown' && (
                  <div className="countdown" aria-live="assertive">
                    {guided.count}
                  </div>
                )}
              </div>
              <h2 id="calibration-title">{step.title}</h2>
              <p>{step.text}</p>
              <p className="status-line" aria-live="polite">
                {status}
              </p>
              {message && (
                <p role="alert" className="error">
                  {message}
                </p>
              )}
              <TorchToggle />
            </>
          )}
        </div>

        <footer className="modal-footer">
          <button type="button" className="primary-action" onClick={onButton ?? undefined} disabled={onButton === null}>
            {buttonLabel}
          </button>
        </footer>
      </div>
    </div>
  );
}
