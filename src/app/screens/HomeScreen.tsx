import type { ReactNode } from 'react';
import { AlertIcon, CheckIcon, ChevronIcon } from '../../components/Icons';
import { WheelGrid } from '../../components/WheelGrid';
import { SENSOR_STATE_TEXT } from '../../components/SensorGate';
import { WHEEL_POSITIONS } from '../../domain/measurement/types';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { formatDate, formatDeg, groundCount, latestRecordFor, recordAt } from '../summary';

function ChecklistItem({
  ok,
  title,
  detail,
  action,
}: {
  ok: boolean;
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <li className={`checklist-item ${ok ? 'is-ok' : 'is-open'}`}>
      <span className="checklist-icon">{ok ? <CheckIcon /> : <AlertIcon />}</span>
      <span className="checklist-text">
        <strong>{title}</strong>
        <span>{detail}</span>
      </span>
      {action}
    </li>
  );
}

export function HomeScreen() {
  const { motion, calibration, environment, records } = useAppState();
  const grounds = groundCount(environment);
  const calibrated = calibration !== null && calibration.gravitySign !== undefined;

  return (
    <>
      <section className="card hero">
        <h1>Sturz messen</h1>
        <p>Das iPhone dient als Neigungsmesser: Lineal an die Felge, Gerät anlegen, zweimal messen.</p>
        <a href={routeHref({ name: 'measure' })} className="button primary-action">
          Messung starten
        </a>
      </section>

      <section className="card">
        <h2>Bereit?</h2>
        <ul className="checklist">
          <ChecklistItem
            ok={motion.state === 'active'}
            title="Bewegungssensor"
            detail={SENSOR_STATE_TEXT[motion.state]}
            action={
              (motion.state === 'idle' || motion.state === 'no_data') && (
                <button type="button" className="small-button" onClick={() => void motion.start()}>
                  Aktivieren
                </button>
              )
            }
          />
          <ChecklistItem
            ok={calibrated}
            title="Gerät kalibriert"
            detail={
              calibration === null
                ? 'Einmal pro Gerät, etwa 2 Minuten.'
                : calibrated
                  ? `Am ${formatDate(calibration.createdAt)}`
                  : 'Bitte neu kalibrieren (Lageprüfung fehlt).'
            }
            action={
              <a href={routeHref({ name: 'calibration' })} className="small-button" aria-label="Zur Kalibrierung">
                <ChevronIcon />
              </a>
            }
          />
          <ChecklistItem
            ok={grounds === WHEEL_POSITIONS.length}
            title="Standort und Boden"
            detail={
              environment ? `${environment.label}: ${grounds} von 4 Rädern gemessen` : 'Wird bei der ersten Messung angelegt.'
            }
          />
        </ul>
      </section>

      <section className="flow-section">
        <div className="card-header">
          <h2>Letzte Messungen</h2>
          {records.length > 0 && <a href={routeHref({ name: 'history' })}>Alle ansehen</a>}
        </div>
        {records.length === 0 ? (
          <p className="hint">Noch keine Messung gespeichert.</p>
        ) : (
          <WheelGrid
            compact
            tiles={WHEEL_POSITIONS.map((position) => {
              const r = latestRecordFor(records, position, environment?.id ?? null);
              return {
                position,
                done: recordAt(records, position, environment?.id ?? null) !== null,
                href: routeHref({ name: 'wheel', position }),
                value: r ? formatDeg(r.measurement.value) : 'offen',
              };
            })}
          />
        )}
      </section>

      <p className="disclaimer">
        Phase 0 – technischer Prototyp. Die Genauigkeit ist nicht validiert; das Ergebnis ersetzt keine Achsvermessung.
      </p>
    </>
  );
}
