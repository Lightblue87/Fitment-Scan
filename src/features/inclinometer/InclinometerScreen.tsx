import { useEffect, useState } from 'react';
import {
  DEFAULT_MAX_OFFSET_DEVIATION_DEG,
  camberFromInclinometer,
  inwardTiltFromEdgeAngle,
  readAngle,
  type ContactEdge,
  type DeviceCalibration,
} from '../../domain/inclinometer/inclinometer';
import { WHEEL_POSITIONS, WHEEL_POSITION_LABELS, type WheelPosition } from '../../domain/measurement/types';
import {
  inclinometerStore,
  newId,
  type CamberRecord,
  type EnvironmentCalibration,
} from '../../storage/inclinometerStore';
import { CalibrationWizard } from './CalibrationWizard';
import {
  CamberAIllustration,
  CamberBIllustration,
  GroundAIllustration,
  GroundBIllustration,
  StandingPositionIllustration,
} from './illustrations';
import { ReversalStep } from './ReversalStep';
import { TorchToggle } from './TorchToggle';
import { torchSignal } from './torch';
import { useDeviceMotion, type DeviceMotion } from './useDeviceMotion';

const fmt = (v: number | null | undefined, digits = 2) => (v === null || v === undefined ? '–' : v.toFixed(digits));

function SensorSection({ motion, calibration }: { motion: DeviceMotion; calibration: DeviceCalibration | null }) {
  const edge = motion.live ? readAngle('edge', motion.live) : null;
  const flat = motion.live ? readAngle('flat_down', motion.live) : null;
  const stateText: Record<typeof motion.state, string> = {
    unsupported: 'Dieser Browser bietet keinen Bewegungssensor.',
    idle: 'Sensor noch nicht aktiviert.',
    requesting: 'Warte auf Freigabe …',
    active: 'Sensor aktiv.',
    no_data: 'Kein Sensor liefert Daten (z. B. am Desktop). Bitte auf dem Smartphone öffnen.',
    denied: 'Zugriff verweigert. In den Safari-Einstellungen „Bewegung & Ausrichtung“ erlauben und Seite neu laden.',
  };
  return (
    <section>
      <h2>1. Bewegungssensor</h2>
      <p>{stateText[motion.state]}</p>
      {(motion.state === 'idle' || motion.state === 'no_data') && (
        <button type="button" onClick={() => void motion.start()}>
          Sensor aktivieren
        </button>
      )}
      <TorchToggle />
      {motion.state === 'active' && (
        <ul className="caps">
          <li>
            <span>Seitenkante (roh)</span>
            <strong>{edge?.ok ? `${fmt(edge.angleDeg)}°` : '—'}</strong>
          </li>
          <li>
            <span>Seitenkante (kalibriert)</span>
            <strong>
              {edge?.ok && calibration
                ? `${fmt(calibration.pitchSign * (edge.angleDeg - calibration.edgeOffsetDeg))}°`
                : '—'}
            </strong>
          </li>
          <li>
            <span>Bildschirm unten (roh)</span>
            <strong>{flat?.ok ? `${fmt(flat.angleDeg)}°` : '—'}</strong>
          </li>
        </ul>
      )}
    </section>
  );
}

function CalibrationSection({
  motion,
  calibration,
  onSave,
  onClear,
}: {
  motion: DeviceMotion;
  calibration: DeviceCalibration | null;
  onSave: (c: DeviceCalibration) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <h2>2. Gerät kalibrieren</h2>
      {calibration ? (
        <p>
          Kalibriert am {new Date(calibration.createdAt).toLocaleString('de-DE')}. Versatz Seitenkante{' '}
          {fmt(calibration.edgeOffsetDeg)}°, Bildschirm unten {fmt(calibration.flatDownOffsetDeg)}°.
          {calibration.gravitySign === undefined && ' Bitte neu kalibrieren, um die Lageprüfung zu aktivieren.'}
        </p>
      ) : (
        <p className="hint">
          Einmal pro Gerät, ohne Hülle. Dauert etwa 2 Minuten; du brauchst eine senkrechte Kante (Türrahmen) und einen
          Tisch. Safari-Tab und Home-Bildschirm-App speichern getrennt.
        </p>
      )}
      <button type="button" className="primary-action" onClick={() => setOpen(true)}>
        {calibration ? 'Neu kalibrieren' : 'Kalibrierung starten'}
      </button>
      {calibration && (
        <button type="button" className="link-button" onClick={onClear}>
          Kalibrierung löschen
        </button>
      )}
      {open && (
        <CalibrationWizard
          motion={motion}
          onClose={() => setOpen(false)}
          onSave={(c) => {
            onSave(c);
            setOpen(false);
          }}
        />
      )}
    </section>
  );
}

function EnvironmentSection({
  motion,
  calibration,
  environment,
  onChange,
}: {
  motion: DeviceMotion;
  calibration: DeviceCalibration | null;
  environment: EnvironmentCalibration | null;
  onChange: (e: EnvironmentCalibration | null) => void;
}) {
  const [label, setLabel] = useState(environment?.label ?? '');
  const [position, setPosition] = useState<WheelPosition>('FL');

  const ensureEnvironment = (): EnvironmentCalibration =>
    environment ?? {
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      label: label.trim() || 'Standort',
      groundRiseTowardVehicleDeg: {},
    };

  return (
    <section>
      <h2>3. Umgebung (Boden)</h2>
      <p className="hint">
        Bodenneigung quer zum Fahrzeug an der Aufstandsfläche jedes Rads. Ein langes, gerades Lineal (ab ca. 1 m)
        quer zum Fahrzeug direkt neben den Reifen legen. Gilt nur, solange das Fahrzeug auf dieser Stelle steht.
      </p>
      <label>
        Standort{' '}
        <input
          value={environment?.label ?? label}
          onChange={(e) => {
            setLabel(e.target.value);
            if (environment) onChange({ ...environment, label: e.target.value });
          }}
          placeholder="z. B. Garage"
        />
      </label>
      <ul className="caps">
        {WHEEL_POSITIONS.map((p) => (
          <li key={p}>
            <span>{WHEEL_POSITION_LABELS[p]}</span>
            <strong>
              {environment?.groundRiseTowardVehicleDeg[p] === undefined
                ? 'nicht gemessen'
                : `${fmt(environment.groundRiseTowardVehicleDeg[p])}°`}
            </strong>
          </li>
        ))}
      </ul>
      <label>
        Rad{' '}
        <select value={position} onChange={(e) => setPosition(e.target.value as WheelPosition)}>
          {WHEEL_POSITIONS.map((p) => (
            <option key={p} value={p}>
              {WHEEL_POSITION_LABELS[p]}
            </option>
          ))}
        </select>
      </label>
      <ReversalStep
        motion={motion}
        posture="flat_down"
        pitchSign={calibration?.pitchSign ?? 1}
        gravitySign={calibration?.gravitySign ?? null}
        disabled={calibration === null}
        firstIllustration={GroundAIllustration}
        secondIllustration={GroundBIllustration}
        firstInstruction="Gerät mit dem Bildschirm nach unten auf das Lineal legen, Oberkante zeigt zum Fahrzeug."
        secondInstruction="Auf derselben Stelle um 180° drehen: Oberkante zeigt vom Fahrzeug weg."
        onDone={(c) => {
          const env = ensureEnvironment();
          onChange({
            ...env,
            groundRiseTowardVehicleDeg: { ...env.groundRiseTowardVehicleDeg, [position]: c.result.angleDeg },
          });
        }}
      />
      {calibration === null && <p className="hint">Zuerst das Gerät kalibrieren.</p>}
      {environment && (
        <button type="button" className="secondary" onClick={() => onChange(null)}>
          Neuer Standort (Bodenwerte löschen)
        </button>
      )}
    </section>
  );
}

interface Repetition {
  inwardDeg: number;
  /** Nur mit der kalibrierten (rechten) Kante vergleichbar; sonst null */
  offsetDeviationDeg: number | null;
}

function CamberSection({
  motion,
  calibration,
  environment,
  onSaved,
}: {
  motion: DeviceMotion;
  calibration: DeviceCalibration | null;
  environment: EnvironmentCalibration | null;
  onSaved: (r: CamberRecord) => void;
}) {
  const [position, setPosition] = useState<WheelPosition>('FL');
  const [edge, setEdge] = useState<ContactEdge>('right');
  const [reps, setReps] = useState<Repetition[]>([]);

  const ground = environment?.groundRiseTowardVehicleDeg[position] ?? null;

  const save = () => {
    if (!calibration || reps.length === 0) return;
    const measurement = camberFromInclinometer({
      wheelTopInwardDeg: reps.map((r) => r.inwardDeg),
      groundRiseTowardVehicleDeg: ground,
      calibrationId: calibration.id,
    });
    onSaved({
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      wheelPosition: position,
      environmentId: environment?.id ?? null,
      environmentLabel: environment?.label ?? null,
      calibrationId: calibration.id,
      repetitionsDeg: reps.map((r) => r.inwardDeg),
      offsetDeviationsDeg: reps.map((r) => r.offsetDeviationDeg),
      measurement,
    });
    setReps([]);
  };

  return (
    <section>
      <h2>4. Sturz messen</h2>
      <p className="hint">
        Gerades Lineal senkrecht an oberes und unteres Felgenhorn legen, nicht an die Reifenflanke. Räder geradeaus,
        Fahrzeug unbewegt. Das Gerät liegt mit einer Längskante am Lineal, der Bildschirm zeigt entlang des
        Fahrzeugs. Tasten an der Kante dürfen das Lineal nicht berühren.
      </p>
      <label>
        Rad{' '}
        <select
          value={position}
          onChange={(e) => {
            setPosition(e.target.value as WheelPosition);
            setReps([]);
          }}
        >
          {WHEEL_POSITIONS.map((p) => (
            <option key={p} value={p}>
              {WHEEL_POSITION_LABELS[p]}
            </option>
          ))}
        </select>
      </label>{' '}
      <label>
        Kante am Lineal (Bildschirm zu dir){' '}
        <select
          value={edge}
          onChange={(e) => {
            setEdge(e.target.value as ContactEdge);
            setReps([]);
          }}
        >
          <option value="right">rechte Längskante</option>
          <option value="left">linke Längskante</option>
        </select>
      </label>
      <details className="help">
        <summary>Wo stehe ich, damit die rechte Kante anliegt?</summary>
        <div className="illustration">
          <StandingPositionIllustration />
        </div>
      </details>
      {edge === 'left' && (
        <p className="hint">Die Grafiken zeigen die rechte Kante. Bei der linken Kante alles seitenverkehrt.</p>
      )}
      <p className="hint">
        Bodenwert für dieses Rad: {ground === null ? 'nicht gemessen (Ergebnis dann nur gegen die Senkrechte)' : `${fmt(ground)}°`}
      </p>
      <ReversalStep
        motion={motion}
        posture="edge"
        pitchSign={calibration?.pitchSign ?? 1}
        gravitySign={calibration?.gravitySign ?? null}
        disabled={calibration === null}
        firstIllustration={edge === 'right' ? CamberAIllustration : undefined}
        secondIllustration={edge === 'right' ? CamberBIllustration : undefined}
        firstInstruction="Gewählte Längskante ans Lineal, Oberkante oben."
        secondInstruction="Um 180° drehen: dieselbe Längskante bleibt am Lineal, Oberkante zeigt nach unten."
        onDone={(c) => {
          const deviation = calibration && edge === 'right' ? c.result.offsetDeg - calibration.edgeOffsetDeg : null;
          setReps((r) => [...r, { inwardDeg: inwardTiltFromEdgeAngle(c.result.angleDeg, edge), offsetDeviationDeg: deviation }]);
        }}
      />
      {reps.length > 0 && (
        <>
          <ol>
            {reps.map((r, i) => (
              <li key={i}>
                Neigung nach innen {fmt(r.inwardDeg)}°
                {r.offsetDeviationDeg !== null && Math.abs(r.offsetDeviationDeg) > DEFAULT_MAX_OFFSET_DEVIATION_DEG && (
                  <span className="error">
                    {' '}
                    – Versatz weicht um {fmt(r.offsetDeviationDeg)}° von der Kalibrierung ab: Anlage prüfen.
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="hint">Empfehlung: mindestens 3 Wiederholungen, das Lineal dazwischen neu anlegen.</p>
          <button type="button" onClick={save}>
            Ergebnis speichern ({reps.length} Wiederholung{reps.length === 1 ? '' : 'en'})
          </button>{' '}
          <button type="button" className="secondary" onClick={() => setReps([])}>
            Verwerfen
          </button>
        </>
      )}
    </section>
  );
}

function ResultsSection({ records, onClear }: { records: CamberRecord[]; onClear: () => void }) {
  return (
    <section>
      <h2>Gespeicherte Sturzmessungen</h2>
      {records.length === 0 ? (
        <p>Noch keine.</p>
      ) : (
        <>
          <ul className="results">
            {records.map((r) => (
              <li key={r.id}>
                <strong>
                  {WHEEL_POSITION_LABELS[r.wheelPosition]}: {fmt(r.measurement.value)}°
                </strong>
                {r.measurement.uncertainty && (
                  <>
                    {' '}
                    (Spannweite {fmt(r.measurement.uncertainty.lower)}° bis {fmt(r.measurement.uncertainty.upper)}°)
                  </>
                )}
                <br />
                <span className="hint">
                  {new Date(r.createdAt).toLocaleString('de-DE')} · Status {r.measurement.status} ·{' '}
                  {r.environmentLabel ?? 'ohne Bodenmessung'} · {r.measurement.notes}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="secondary" onClick={onClear}>
            Alle löschen
          </button>
        </>
      )}
    </section>
  );
}

/**
 * Kontakt-Neigungsmesser für den Sturz. Liefert eine manuelle Messung mit dem
 * Smartphone-Sensor; die Genauigkeit ist nicht validiert.
 */
export function InclinometerScreen() {
  const motion = useDeviceMotion();
  useEffect(() => () => torchSignal.stop(), []);
  const [calibration, setCalibration] = useState(() => inclinometerStore.loadCalibration());
  const [environment, setEnvironment] = useState(() => inclinometerStore.loadEnvironment());
  const [records, setRecords] = useState(() => inclinometerStore.loadCamberRecords());

  return (
    <div className="inclinometer">
      <p className="status">
        Sturz per Neigungssensor. Negativer Sturz = Radoberseite nach innen. Die Genauigkeit des Sensors ist nicht
        validiert; das Ergebnis ersetzt keine Achsvermessung.
      </p>
      <SensorSection motion={motion} calibration={calibration} />
      <CalibrationSection
        key={`calibration-${calibration?.id ?? 'none'}`}
        motion={motion}
        calibration={calibration}
        onSave={(c) => {
          inclinometerStore.saveCalibration(c);
          setCalibration(c);
        }}
        onClear={() => {
          inclinometerStore.clearCalibration();
          setCalibration(null);
        }}
      />
      <EnvironmentSection
        key={`environment-${environment?.id ?? 'none'}`}
        motion={motion}
        calibration={calibration}
        environment={environment}
        onChange={(e) => {
          if (e) inclinometerStore.saveEnvironment(e);
          else inclinometerStore.clearEnvironment();
          setEnvironment(e);
        }}
      />
      <CamberSection
        motion={motion}
        calibration={calibration}
        environment={environment}
        onSaved={(r) => {
          const next = [r, ...records];
          inclinometerStore.saveCamberRecords(next);
          setRecords(next);
        }}
      />
      <ResultsSection
        records={records}
        onClear={() => {
          inclinometerStore.saveCamberRecords([]);
          setRecords([]);
        }}
      />
    </div>
  );
}
