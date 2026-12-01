import { useState } from 'react';
import { WheelGrid } from '../../components/WheelGrid';
import { WHEEL_POSITIONS } from '../../domain/measurement/types';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { formatDeg, groundCount, recordAt } from '../summary';

function LocationCard() {
  const { environment, renameEnvironment, resetEnvironment } = useAppState();
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(environment?.label ?? '');
  const grounds = groundCount(environment);

  return (
    <section className="card">
      <div className="card-header">
        <h2>Standort</h2>
        {!editing && (
          <button type="button" className="link-button" onClick={() => setEditing(true)}>
            Ändern
          </button>
        )}
      </div>
      {editing ? (
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            renameEnvironment(label);
            setEditing(false);
          }}
        >
          <label>
            Name
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="z. B. Garage" autoFocus />
          </label>
          <div className="button-row">
            <button type="submit">Speichern</button>
            {environment && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  if (window.confirm('Neuen Standort beginnen? Die Bodenwerte dieses Standorts werden verworfen.')) {
                    resetEnvironment();
                    setLabel('');
                    setEditing(false);
                  }
                }}
              >
                Neuer Standort
              </button>
            )}
          </div>
        </form>
      ) : (
        <p>
          <strong>{environment?.label ?? 'Noch kein Standort'}</strong>
          <br />
          <span className="hint">
            {environment
              ? `Bodenneigung an ${grounds} von 4 Rädern gemessen. Gilt nur, solange das Fahrzeug hier steht.`
              : 'Wird bei der ersten Bodenmessung angelegt.'}
          </span>
        </p>
      )}
    </section>
  );
}

export function MeasureScreen() {
  const { calibration, environment, records } = useAppState();
  const measuredCount = WHEEL_POSITIONS.filter((p) => recordAt(records, p, environment?.id ?? null) !== null).length;

  return (
    <>
      <h1 className="page-title">Messen</h1>

      {calibration === null ? (
        <div className="card callout">
          <h2>Zuerst kalibrieren</h2>
          <p>Vor der ersten Messung muss das Gerät einmal kalibriert werden (etwa 2 Minuten).</p>
          <a href={routeHref({ name: 'calibration' })} className="button primary-action">
            Zur Kalibrierung
          </a>
        </div>
      ) : (
        calibration.gravitySign === undefined && (
          <div className="card callout">
            <p>Die Kalibrierung ist veraltet. Bitte neu kalibrieren, damit die Lage sicher erkannt wird.</p>
            <a href={routeHref({ name: 'calibration' })}>Zur Kalibrierung</a>
          </div>
        )
      )}

      <LocationCard key={environment?.id ?? 'none'} />

      <section className="flow-section">
        <h2>Rad wählen</h2>
        <p className="hint">Räder geradeaus, Fahrzeug unbewegt auf möglichst ebenem Boden, normale Beladung.</p>
        <WheelGrid
          tiles={WHEEL_POSITIONS.map((position) => {
            const r = recordAt(records, position, environment?.id ?? null);
            const ground = environment?.groundRiseTowardVehicleDeg[position];
            return {
              position,
              done: r !== null,
              href: routeHref({ name: 'wheel', position }),
              value: r ? formatDeg(r.measurement.value) : 'offen',
              detail: ground === undefined ? 'Boden fehlt' : `Boden ${formatDeg(ground)}`,
            };
          })}
        />
        {measuredCount > 0 && (
          <a href={routeHref({ name: 'summary' })} className="button secondary full-width">
            Zusammenfassung ({measuredCount} von 4)
          </a>
        )}
      </section>
    </>
  );
}
