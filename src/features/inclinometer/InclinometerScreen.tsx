import { useState } from 'react';
import {
  DEFAULT_MAX_OFFSET_DEVIATION_DEG,
  camberFromInclinometer,
  inwardTiltFromEdgeAngle,
  pitchSignFromDirectionTest,
  readAngle,
  type ContactEdge,
  type DeviceCalibration,
  type SampleSummary,
} from '../../domain/inclinometer/inclinometer';
import { WHEEL_POSITIONS, WHEEL_POSITION_LABELS, type WheelPosition } from '../../domain/measurement/types';
import {
  inclinometerStore,
  newId,
  type CamberRecord,
  type EnvironmentCalibration,
} from '../../storage/inclinometerStore';
import { ReversalStep, describeCaptureFailure, type ReversalCapture } from './ReversalStep';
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
  const [editing, setEditing] = useState(calibration === null);
  const [baseline, setBaseline] = useState<number | null>(null);
  const [pitchSign, setPitchSign] = useState<1 | -1 | null>(null);
  const [edgeCapture, setEdgeCapture] = useState<ReversalCapture | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const captureDirection = async (step: 'baseline' | 'tilted') => {
    setBusy(true);
    setMessage('');
    const r = await motion.capture('edge', { settleMs: 1000, durationMs: 800, maxStdDeg: 1 });
    setBusy(false);
    if (!r.ok) {
      setMessage(describeCaptureFailure(r));
      return;
    }
    if (step === 'baseline') {
      setBaseline(r.summary.meanDeg);
      return;
    }
    const sign = baseline === null ? null : pitchSignFromDirectionTest(baseline, r.summary.meanDeg);
    if (sign === null) {
      setMessage('Kippung zu gering erkannt. Oberkante deutlicher (ca. 10–20°) nach rechts kippen.');
      return;
    }
    setPitchSign(sign);
  };

  const finish = (flatCapture: ReversalCapture) => {
    if (pitchSign === null || edgeCapture === null) return;
    const stds: SampleSummary[] = [edgeCapture.first, edgeCapture.second, flatCapture.first, flatCapture.second];
    onSave({
      schemaVersion: 1,
      id: newId(),
      createdAt: new Date().toISOString(),
      label: navigator.userAgent,
      pitchSign,
      edgeOffsetDeg: edgeCapture.result.offsetDeg,
      flatDownOffsetDeg: flatCapture.result.offsetDeg,
      maxSampleStdDeg: Math.max(...stds.map((s) => s.stdDeg)),
    });
    setEditing(false);
    setBaseline(null);
    setPitchSign(null);
    setEdgeCapture(null);
  };

  return (
    <section>
      <h2>2. Gerät kalibrieren</h2>
      {calibration && !editing ? (
        <>
          <p>
            Kalibriert am {new Date(calibration.createdAt).toLocaleString('de-DE')}. Versatz Seitenkante{' '}
            {fmt(calibration.edgeOffsetDeg)}°, Bildschirm unten {fmt(calibration.flatDownOffsetDeg)}°, Richtung{' '}
            {calibration.pitchSign === 1 ? 'Standard' : 'umgekehrt'}.
          </p>
          <button type="button" className="secondary" onClick={() => setEditing(true)}>
            Neu kalibrieren
          </button>{' '}
          <button type="button" className="secondary" onClick={onClear}>
            Kalibrierung löschen
          </button>
        </>
      ) : (
        <>
          <p className="hint">
            Einmal pro Gerät und Browser bzw. installierter App. Ohne Hülle messen. Die Rückseite nie als Anlage
            verwenden (Kamerabuckel).
          </p>
          <h3>a) Richtungstest</h3>
          <p>
            Gerät hochkant, Bildschirm zu dir, senkrecht halten.{' '}
            {baseline === null ? '' : `Ausgangslage ${fmt(baseline)}°. Jetzt die Oberkante deutlich nach rechts kippen.`}
          </p>
          <button
            type="button"
            disabled={busy || motion.state !== 'active'}
            onClick={() => void captureDirection(baseline === null ? 'baseline' : 'tilted')}
          >
            {busy ? 'Ruhig halten …' : baseline === null ? 'Ausgangslage aufnehmen' : 'Gekippt aufnehmen'}
          </button>
          {pitchSign !== null && <p>Richtung erkannt: {pitchSign === 1 ? 'Standard' : 'umgekehrt'}.</p>}
          {message && (
            <p role="alert" className="error">
              {message}
            </p>
          )}

          <h3>b) Seitenkante</h3>
          {edgeCapture ? (
            <p>Versatz Seitenkante: {fmt(edgeCapture.result.offsetDeg)}°</p>
          ) : (
            <ReversalStep
              motion={motion}
              posture="edge"
              pitchSign={pitchSign ?? 1}
              disabled={pitchSign === null}
              firstInstruction="Rechte Längskante an eine feste, gerade Kante legen (Türrahmen, Schrank), Oberkante oben."
              secondInstruction="Gerät um 180° drehen: dieselbe Längskante bleibt anliegend, Oberkante zeigt nach unten."
              onDone={setEdgeCapture}
            />
          )}

          <h3>c) Bildschirm nach unten</h3>
          <ReversalStep
            motion={motion}
            posture="flat_down"
            pitchSign={pitchSign ?? 1}
            disabled={edgeCapture === null}
            firstInstruction="Gerät mit dem Bildschirm nach unten auf eine feste, ebene Fläche legen. Position mit dem Finger markieren."
            secondInstruction="Gerät auf derselben Stelle um 180° drehen, Bildschirm bleibt unten."
            onDone={finish}
          />
        </>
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
        disabled={calibration === null}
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
      <p className="hint">
        Bodenwert für dieses Rad: {ground === null ? 'nicht gemessen (Ergebnis dann nur gegen die Senkrechte)' : `${fmt(ground)}°`}
      </p>
      <ReversalStep
        motion={motion}
        posture="edge"
        pitchSign={calibration?.pitchSign ?? 1}
        disabled={calibration === null}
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
