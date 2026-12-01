import { ChevronIcon } from '../../components/Icons';
import { SENSOR_STATE_TEXT } from '../../components/SensorGate';
import { readAngle } from '../../domain/inclinometer/inclinometer';
import { TorchToggle } from '../../features/inclinometer/TorchToggle';
import pkg from '../../../package.json';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { formatDate, formatDeg } from '../summary';

function SensorDiagnostics() {
  const { motion, calibration } = useAppState();
  const edge = motion.live ? readAngle('edge', motion.live) : null;
  const flat = motion.live ? readAngle('flat_down', motion.live) : null;
  return (
    <section className="card">
      <h2>Sensor-Diagnose</h2>
      <p>{SENSOR_STATE_TEXT[motion.state]}</p>
      {(motion.state === 'idle' || motion.state === 'no_data') && (
        <button type="button" onClick={() => void motion.start()}>
          Sensor aktivieren
        </button>
      )}
      {motion.state === 'active' && (
        <ul className="facts">
          <li>
            <span>Seitenkante (roh)</span>
            <strong>{edge?.ok ? formatDeg(edge.angleDeg) : '—'}</strong>
          </li>
          <li>
            <span>Seitenkante (kalibriert)</span>
            <strong>
              {edge?.ok && calibration
                ? formatDeg(calibration.pitchSign * (edge.angleDeg - calibration.edgeOffsetDeg))
                : '—'}
            </strong>
          </li>
          <li>
            <span>Bildschirm unten (roh)</span>
            <strong>{flat?.ok ? formatDeg(flat.angleDeg) : '—'}</strong>
          </li>
        </ul>
      )}
    </section>
  );
}

export function MoreScreen() {
  const { calibration } = useAppState();
  return (
    <>
      <h1 className="page-title">Mehr</h1>

      <nav className="card link-list" aria-label="Weitere Bereiche">
        <a href={routeHref({ name: 'calibration' })}>
          <span>
            <strong>Kalibrierung</strong>
            <span className="hint">
              {calibration ? `Kalibriert am ${formatDate(calibration.createdAt)}` : 'Noch nicht kalibriert'}
            </span>
          </span>
          <ChevronIcon />
        </a>
        <a href={routeHref({ name: 'camera' })}>
          <span>
            <strong>Kamera-Test</strong>
            <span className="hint">Entwicklung: Kamerabild und Browser-Fähigkeiten</span>
          </span>
          <ChevronIcon />
        </a>
      </nav>

      <section className="card">
        <h2>Signale</h2>
        <p className="hint">
          Töne begleiten jede Messung. Bei Stummschaltung oder wenn der Bildschirm nach unten zeigt, hilft der Blitz.
        </p>
        <TorchToggle />
      </section>

      <SensorDiagnostics />

      <section className="card">
        <h2>Hinweise</h2>
        <ul className="plain-list">
          <li>Die Genauigkeit des Smartphone-Sensors ist nicht validiert.</li>
          <li>Das Ergebnis ersetzt keine Achsvermessung und ist keine TÜV- oder Freigängigkeitsaussage.</li>
          <li>Alle Daten bleiben auf diesem Gerät. Es werden keine Bilder hochgeladen.</li>
        </ul>
        <p className="hint">
          FitmentScan {pkg.version} · Phase 0 (technischer Prototyp)
        </p>
      </section>
    </>
  );
}
