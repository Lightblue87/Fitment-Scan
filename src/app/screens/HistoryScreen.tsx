import { WHEEL_POSITION_LABELS } from '../../domain/measurement/types';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { STATUS_LABELS, formatDate, formatDeg, groupByEnvironment } from '../summary';

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function HistoryScreen() {
  const { records, deleteRecord, clearRecords } = useAppState();

  if (records.length === 0) {
    return (
      <>
        <h1 className="page-title">Verlauf</h1>
        <div className="card empty">
          <p>Noch keine Messung gespeichert.</p>
          <a href={routeHref({ name: 'measure' })} className="button primary-action">
            Erste Messung starten
          </a>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title">Verlauf</h1>
      {groupByEnvironment(records).map((group) => (
        <section key={group.key} className="history-group">
          <h2>{group.label}</h2>
          <ul className="record-list">
            {group.records.map((r) => (
              <li key={r.id} className="card record-card">
                <div className="record-main">
                  <span className="record-wheel">{capitalize(WHEEL_POSITION_LABELS[r.wheelPosition])}</span>
                  <span className="record-value">{formatDeg(r.measurement.value)}</span>
                </div>
                <div className="record-meta">
                  <span className={`badge badge-${r.measurement.status}`}>{STATUS_LABELS[r.measurement.status]}</span>
                  <span>{formatDate(r.createdAt)}</span>
                  {r.measurement.uncertainty && (
                    <span>
                      Spannweite {formatDeg(r.measurement.uncertainty.lower)} bis{' '}
                      {formatDeg(r.measurement.uncertainty.upper)}
                    </span>
                  )}
                </div>
                <details className="help">
                  <summary>Details</summary>
                  <p className="hint">Neigung nach innen je Wiederholung:</p>
                  <ol>
                    {r.repetitionsDeg.map((v, i) => (
                      <li key={i}>{formatDeg(v)}</li>
                    ))}
                  </ol>
                  <p className="hint">{r.measurement.notes}</p>
                  <button
                    type="button"
                    className="link-button danger"
                    onClick={() => {
                      if (window.confirm('Diese Messung löschen?')) deleteRecord(r.id);
                    }}
                  >
                    Messung löschen
                  </button>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <button
        type="button"
        className="link-button danger"
        onClick={() => {
          if (window.confirm('Alle gespeicherten Messungen löschen?')) clearRecords();
        }}
      >
        Alle Messungen löschen
      </button>
    </>
  );
}
