import { useEffect, useState, type ReactNode } from 'react';
import { ActionDock } from '../../components/ActionDock';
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
import { STATUS_LABELS, formatDeg, nextUnmeasured } from '../summary';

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

export function wheelName(position: WheelPosition): string {
  const label = WHEEL_POSITION_LABELS[position];
  return label.charAt(0).toUpperCase() + label.slice(1);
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

/** Ausführliche Anleitung und Signale: bei Bedarf aufklappbar, sonst aus dem Weg. */
function Guide({ children }: { children: ReactNode }) {
  return (
    <details className="help">
      <summary>Anleitung und Signale</summary>
      <div className="help-body">
        {children}
        <TorchToggle />
      </div>
    </details>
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
      <section className="flow-section">
        <h2>Bodenneigung</h2>
        <p>
          Schon gemessen: <strong className="value">{formatDeg(existing)}</strong> ({environment?.label})
        </p>
        <button type="button" className="link-button" onClick={() => setRemeasure(true)}>
          Boden neu messen
        </button>
        <ActionDock>
          <button type="button" className="primary-action" onClick={onNext}>
            Weiter zum Sturz
          </button>
        </ActionDock>
      </section>
    );
  }

  return (
    <section className="flow-section">
      <h2>Bodenneigung</h2>
      <Guide>
        <p>
          Ein langes, gerades Lineal (ab ca. 1 m) quer zum Fahrzeug direkt neben den Reifen legen. So wird ein
          schiefer Boden aus dem Sturz herausgerechnet. Gilt nur, solange das Fahrzeug hier steht.
        </p>
      </Guide>
      <SensorGate>
        <ReversalStep
          motion={motion}
          posture="flat_down"
          pitchSign={calibration.pitchSign}
          gravitySign={calibration.gravitySign ?? null}
          firstIllustration={GroundAIllustration}
          secondIllustration={GroundBIllustration}
          firstInstruction="Display nach unten aufs Lineal, Oberkante zum Fahrzeug."
          secondInstruction="Auf derselben Stelle um 180° drehen, Oberkante vom Fahrzeug weg."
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
    <section className="flow-section">
      <h2>Sturz</h2>
      <fieldset className="segmented">
        <legend>Kante am Lineal</legend>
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
      <Guide>
        <p>
          Gerades Lineal senkrecht an oberes und unteres Felgenhorn legen, nicht an die Reifenflanke. Räder geradeaus,
          Fahrzeug unbewegt. Das iPhone liegt ohne Hülle mit einer Längskante am Lineal, der Bildschirm zeigt entlang des
          Fahrzeugs; Tasten berühren das Lineal nicht.
        </p>
        <p>So stehst du, damit die rechte Kante anliegt:</p>
        <div className="illustration">
          <StandingPositionIllustration />
        </div>
        {edge === 'left' && <p>Bei der linken Kante gelten die Grafiken seitenverkehrt.</p>}
      </Guide>

      <SensorGate>
        <ReversalStep
          motion={motion}
          posture="edge"
          pitchSign={calibration.pitchSign}
          gravitySign={calibration.gravitySign ?? null}
          firstIllustration={edge === 'right' ? CamberAIllustration : undefined}
          secondIllustration={edge === 'right' ? CamberBIllustration : undefined}
          firstInstruction="Kante ans Lineal an der Felge, Oberkante oben."
          secondInstruction="Um 180° drehen: gleiche Kante am Lineal, Oberkante unten."
          dockExtra={
            reps.length > 0 && (
              <button type="button" className="dock-secondary" onClick={onNext}>
                Weiter zum Ergebnis ({reps.length} von {RECOMMENDED_REPETITIONS})
              </button>
            )
          }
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
          Wiederholungen {reps.length} von {RECOMMENDED_REPETITIONS}
        </h3>
        {reps.length === 0 ? (
          <p className="hint">Nach jeder Messung das Lineal neu anlegen.</p>
        ) : (
          <>
            <ol>
              {reps.map((r, i) => (
                <li key={i}>
                  {formatDeg(r.inwardDeg)} nach innen
                  {r.offsetDeviationDeg !== null && Math.abs(r.offsetDeviationDeg) > DEFAULT_MAX_OFFSET_DEVIATION_DEG && (
                    <span className="error"> – Anlage prüfen (Versatz {formatDeg(r.offsetDeviationDeg)})</span>
                  )}
                </li>
              ))}
            </ol>
            <button type="button" className="link-button" onClick={() => setReps(() => [])}>
              Wiederholungen verwerfen
            </button>
          </>
        )}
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
  const { environment, records, addRecord } = useAppState();
  const [savedEnvironmentId, setSavedEnvironmentId] = useState<string | null | undefined>(undefined);
  const saved = savedEnvironmentId !== undefined;
  const ground = environment?.groundRiseTowardVehicleDeg[position] ?? null;
  const measurement = camberFromInclinometer({
    wheelTopInwardDeg: reps.map((r) => r.inwardDeg),
    groundRiseTowardVehicleDeg: ground,
    calibrationId: calibration.id,
  });

  const save = () => {
    const environmentId = ground === null ? null : (environment?.id ?? null);
    addRecord({
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      wheelPosition: position,
      environmentId,
      environmentLabel: ground === null ? null : (environment?.label ?? null),
      calibrationId: calibration.id,
      repetitionsDeg: reps.map((r) => r.inwardDeg),
      offsetDeviationsDeg: reps.map((r) => r.offsetDeviationDeg),
      measurement,
    });
    setSavedEnvironmentId(environmentId);
  };

  const next = saved ? nextUnmeasured(records, position, savedEnvironmentId ?? null) : null;

  return (
    <section className="flow-section">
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
        <>
          <p className="saved-note">
            <CheckIcon /> Gespeichert
          </p>
          <ActionDock>
            <div className="action-dock-extra">
              <a href={routeHref({ name: 'measure' })} className="dock-secondary">
                Zur Radauswahl
              </a>
            </div>
            {next ? (
              <a href={routeHref({ name: 'wheel', position: next })} className="button primary-action">
                Weiter: {wheelName(next)}
              </a>
            ) : (
              <a href={routeHref({ name: 'summary' })} className="button primary-action">
                Zusammenfassung
              </a>
            )}
          </ActionDock>
        </>
      ) : (
        <>
          <button type="button" className="link-button" onClick={onBack}>
            Zurück zur Messung
          </button>
          <ActionDock>
            <button type="button" className="primary-action" onClick={save}>
              Ergebnis speichern
            </button>
          </ActionDock>
        </>
      )}
    </section>
  );
}

/** Geführte Messung für ein Rad (Fokusmodus): Boden → Sturz → Ergebnis. */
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
      <h1 className="page-title">{wheelName(position)}</h1>

      {calibration === null ? (
        <section className="flow-section">
          <h2>Zuerst kalibrieren</h2>
          <p>Ohne Gerätekalibrierung ist keine Messung möglich.</p>
          <ActionDock>
            <a href={routeHref({ name: 'calibration' })} className="button primary-action">
              Zur Kalibrierung
            </a>
          </ActionDock>
        </section>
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
        </>
      )}
    </>
  );
}
