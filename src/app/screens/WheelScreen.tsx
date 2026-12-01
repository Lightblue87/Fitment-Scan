import { useEffect, useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { CheckIcon } from '../../components/Icons';
import { SensorGate } from '../../components/SensorGate';
import {
  DEFAULT_MAX_OFFSET_DEVIATION_DEG,
  camberFromInclinometer,
  inwardTiltFromEdgeAngle,
  type ContactEdge,
  type DeviceCalibration,
} from '../../domain/inclinometer/inclinometer';
import { WHEEL_POSITION_LABELS, type WheelPosition } from '../../domain/measurement/types';
import {
  CamberAIllustration,
  CamberBIllustration,
  GroundAIllustration,
  GroundBIllustration,
  StandingPositionIllustration,
} from '../../features/inclinometer/illustrations';
import { ReversalStep } from '../../features/inclinometer/ReversalStep';
import { TorchToggle } from '../../features/inclinometer/TorchToggle';
import { newId } from '../../storage/inclinometerStore';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { STATUS_LABELS, formatDeg } from '../summary';

type Step = 'ground' | 'camber' | 'result';

const STEPS: Array<{ id: Step; label: string }> = [
  { id: 'ground', label: 'Boden' },
  { id: 'camber', label: 'Sturz' },
  { id: 'result', label: 'Ergebnis' },
];

const RECOMMENDED_REPETITIONS = 3;

interface Repetition {
  inwardDeg: number;
  /** Nur mit der kalibrierten (rechten) Kante vergleichbar; sonst null */
  offsetDeviationDeg: number | null;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function Stepper({ current }: { current: Step }) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="stepper" aria-label="Fortschritt">
      {STEPS.map((s, i) => (
        <li
          key={s.id}
          className={i < index ? 'is-done' : i === index ? 'is-current' : ''}
          aria-current={i === index ? 'step' : undefined}
        >
          <span className="stepper-number">{i < index ? <CheckIcon /> : i + 1}</span>
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function GroundStep({
  position,
  calibration,
  onNext,
}: {
  position: WheelPosition;
  calibration: DeviceCalibration;
  onNext: () => void;
}) {
  const { motion, environment, saveGround } = useAppState();
  const existing = environment?.groundRiseTowardVehicleDeg[position];
  const [remeasure, setRemeasure] = useState(existing === undefined);

  if (!remeasure && existing !== undefined) {
    return (
      <section className="card">
        <h2>Bodenneigung</h2>
        <p>
          Für dieses Rad schon gemessen: <strong>{formatDeg(existing)}</strong> ({environment?.label}).
        </p>
        <div className="button-stack">
          <button type="button" className="primary-action" onClick={onNext}>
            Weiter zum Sturz
          </button>
          <button type="button" className="secondary" onClick={() => setRemeasure(true)}>
            Boden neu messen
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Bodenneigung messen</h2>
      <p className="hint">
        Langes, gerades Lineal (ab ca. 1 m) quer zum Fahrzeug direkt neben den Reifen legen. So wird ein schiefer
        Boden aus dem Sturz herausgerechnet.
      </p>
      <SensorGate>
        <ReversalStep
          motion={motion}
          posture="flat_down"
          pitchSign={calibration.pitchSign}
          gravitySign={calibration.gravitySign ?? null}
          firstIllustration={GroundAIllustration}
          secondIllustration={GroundBIllustration}
          firstInstruction="Gerät mit dem Bildschirm nach unten auf das Lineal legen, Oberkante zeigt zum Fahrzeug."
          secondInstruction="Auf derselben Stelle um 180° drehen: Oberkante zeigt vom Fahrzeug weg."
          onDone={(c) => {
            saveGround(position, c.result.angleDeg);
            onNext();
          }}
        />
      </SensorGate>
      <button type="button" className="link-button" onClick={onNext}>
        Ohne Bodenmessung weiter (Ergebnis dann unsicher)
      </button>
    </section>
  );
}

function CamberStep({
  calibration,
  reps,
  setReps,
  edge,
  setEdge,
  onNext,
}: {
  calibration: DeviceCalibration;
  reps: Repetition[];
  setReps: (update: (r: Repetition[]) => Repetition[]) => void;
  edge: ContactEdge;
  setEdge: (e: ContactEdge) => void;
  onNext: () => void;
}) {
  const { motion } = useAppState();

  return (
    <section className="card">
      <h2>Sturz messen</h2>
      <p className="hint">
        Gerades Lineal senkrecht an oberes und unteres Felgenhorn legen, nicht an die Reifenflanke. Das Gerät liegt mit
        einer Längskante am Lineal, der Bildschirm zeigt entlang des Fahrzeugs. Ohne Hülle, Tasten nicht am Lineal.
      </p>

      <fieldset className="segmented">
        <legend>Kante am Lineal (Bildschirm zu dir)</legend>
        {(['right', 'left'] as const).map((value) => (
          <label key={value} className={edge === value ? 'is-selected' : ''}>
            <input
              type="radio"
              name="edge"
              value={value}
              checked={edge === value}
              onChange={() => {
                setEdge(value);
                setReps(() => []);
              }}
            />
            {value === 'right' ? 'Rechte Kante' : 'Linke Kante'}
          </label>
        ))}
      </fieldset>
      <details className="help">
        <summary>Wo stehe ich, damit die rechte Kante anliegt?</summary>
        <div className="illustration">
          <StandingPositionIllustration />
        </div>
      </details>
      {edge === 'left' && (
        <p className="hint">Die Grafiken zeigen die rechte Kante. Bei der linken Kante alles seitenverkehrt.</p>
      )}

      <SensorGate>
        <ReversalStep
          motion={motion}
          posture="edge"
          pitchSign={calibration.pitchSign}
          gravitySign={calibration.gravitySign ?? null}
          firstIllustration={edge === 'right' ? CamberAIllustration : undefined}
          secondIllustration={edge === 'right' ? CamberBIllustration : undefined}
          firstInstruction="Gewählte Längskante ans Lineal, Oberkante oben."
          secondInstruction="Um 180° drehen: dieselbe Längskante bleibt am Lineal, Oberkante zeigt nach unten."
          onDone={(c) => {
            const deviation = edge === 'right' ? c.result.offsetDeg - calibration.edgeOffsetDeg : null;
            setReps((r) => [
              ...r,
              { inwardDeg: inwardTiltFromEdgeAngle(c.result.angleDeg, edge), offsetDeviationDeg: deviation },
            ]);
          }}
        />
      </SensorGate>

      <div className="repetitions">
        <h3>
          Wiederholungen: {reps.length} von {RECOMMENDED_REPETITIONS} empfohlen
        </h3>
        {reps.length === 0 ? (
          <p className="hint">Nach jeder Messung das Lineal neu anlegen.</p>
        ) : (
          <ol>
            {reps.map((r, i) => (
              <li key={i}>
                Neigung nach innen {formatDeg(r.inwardDeg)}
                {r.offsetDeviationDeg !== null && Math.abs(r.offsetDeviationDeg) > DEFAULT_MAX_OFFSET_DEVIATION_DEG && (
                  <span className="error">
                    {' '}
                    – Versatz weicht um {formatDeg(r.offsetDeviationDeg)} von der Kalibrierung ab: Anlage prüfen.
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
        <div className="button-row">
          <button type="button" onClick={onNext} disabled={reps.length === 0}>
            Weiter zum Ergebnis
          </button>
          {reps.length > 0 && (
            <button type="button" className="secondary" onClick={() => setReps(() => [])}>
              Verwerfen
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ResultStep({
  position,
  calibration,
  reps,
  onBack,
}: {
  position: WheelPosition;
  calibration: DeviceCalibration;
  reps: Repetition[];
  onBack: () => void;
}) {
  const { environment, addRecord } = useAppState();
  const [saved, setSaved] = useState(false);
  const ground = environment?.groundRiseTowardVehicleDeg[position] ?? null;
  const measurement = camberFromInclinometer({
    wheelTopInwardDeg: reps.map((r) => r.inwardDeg),
    groundRiseTowardVehicleDeg: ground,
    calibrationId: calibration.id,
  });

  const save = () => {
    addRecord({
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      wheelPosition: position,
      environmentId: ground === null ? null : (environment?.id ?? null),
      environmentLabel: ground === null ? null : (environment?.label ?? null),
      calibrationId: calibration.id,
      repetitionsDeg: reps.map((r) => r.inwardDeg),
      offsetDeviationsDeg: reps.map((r) => r.offsetDeviationDeg),
      measurement,
    });
    setSaved(true);
  };

  return (
    <section className="card">
      <h2>Ergebnis</h2>
      <p className="result-value">{formatDeg(measurement.value)}</p>
      <p className="result-caption">Sturz · negativ = Radoberseite nach innen</p>
      <ul className="facts">
        <li>
          <span>Status</span>
          <strong>{STATUS_LABELS[measurement.status]}</strong>
        </li>
        <li>
          <span>Spannweite</span>
          <strong>
            {measurement.uncertainty
              ? `${formatDeg(measurement.uncertainty.lower)} bis ${formatDeg(measurement.uncertainty.upper)}`
              : 'erst ab 2 Wiederholungen'}
          </strong>
        </li>
        <li>
          <span>Wiederholungen</span>
          <strong>{reps.length}</strong>
        </li>
        <li>
          <span>Boden</span>
          <strong>{ground === null ? 'nicht gemessen' : formatDeg(ground)}</strong>
        </li>
      </ul>
      <p className="hint">{measurement.notes}</p>

      {saved ? (
        <div className="saved">
          <p className="saved-note">
            <CheckIcon /> Gespeichert
          </p>
          <div className="button-stack">
            <a href={routeHref({ name: 'measure' })} className="button primary-action">
              Nächstes Rad
            </a>
            <a href={routeHref({ name: 'history' })} className="button secondary">
              Zum Verlauf
            </a>
          </div>
        </div>
      ) : (
        <div className="button-stack">
          <button type="button" className="primary-action" onClick={save}>
            Ergebnis speichern
          </button>
          <button type="button" className="secondary" onClick={onBack}>
            Zurück zur Messung
          </button>
        </div>
      )}
    </section>
  );
}

/** Geführte Messung für ein Rad: Boden → Sturz → Ergebnis. */
export function WheelScreen({ position }: { position: WheelPosition }) {
  const { calibration } = useAppState();
  const [step, setStep] = useState<Step>('ground');
  const [reps, setReps] = useState<Repetition[]>([]);
  const [edge, setEdge] = useState<ContactEdge>('right');

  // Beim Schrittwechsel an den Anfang springen, damit der neue Schritt vollständig sichtbar ist
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  return (
    <>
      <BackLink href={routeHref({ name: 'measure' })} label="Radauswahl" />
      <h1 className="page-title">{capitalize(WHEEL_POSITION_LABELS[position])}</h1>

      {calibration === null ? (
        <div className="card callout">
          <h2>Zuerst kalibrieren</h2>
          <p>Ohne Gerätekalibrierung ist keine Messung möglich.</p>
          <a href={routeHref({ name: 'calibration' })} className="button primary-action">
            Zur Kalibrierung
          </a>
        </div>
      ) : (
        <>
          <Stepper current={step} />
          {step === 'ground' && (
            <GroundStep position={position} calibration={calibration} onNext={() => setStep('camber')} />
          )}
          {step === 'camber' && (
            <CamberStep
              calibration={calibration}
              reps={reps}
              setReps={setReps}
              edge={edge}
              setEdge={setEdge}
              onNext={() => setStep('result')}
            />
          )}
          {step === 'result' && (
            <ResultStep position={position} calibration={calibration} reps={reps} onBack={() => setStep('camber')} />
          )}
          {step !== 'result' && (
            <details className="help">
              <summary>Signale bei Stummschaltung</summary>
              <TorchToggle />
            </details>
          )}
        </>
      )}
    </>
  );
}
