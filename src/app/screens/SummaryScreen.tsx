import { BackLink } from '../../components/BackLink';
import { WheelGrid } from '../../components/WheelGrid';
import { WHEEL_POSITIONS } from '../../domain/measurement/types';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { STATUS_LABELS, axleSummaries, formatDate, formatDeg, recordAt } from '../summary';

const AXLE_LABELS = { front: 'Vorderachse', rear: 'Hinterachse' } as const;

/** Übersicht aller vier Räder am aktuellen Standort mit Links-rechts-Vergleich je Achse. */
export function SummaryScreen() {
  const { environment, records } = useAppState();
  const envId = environment?.id ?? null;
  const measured = WHEEL_POSITIONS.filter((p) => recordAt(records, p, envId) !== null).length;

  return (
    <>
      <BackLink href={routeHref({ name: 'measure' })} label="Radauswahl" />
      <h1 className="page-title">Zusammenfassung</h1>
      <p className="hint">
        {environment ? `${environment.label} · ${measured} von 4 Rädern gemessen` : 'Noch kein Standort angelegt.'}
      </p>

      <WheelGrid
        tiles={WHEEL_POSITIONS.map((position) => {
          const r = recordAt(records, position, envId);
          return {
            position,
            done: r !== null,
            href: routeHref({ name: 'wheel', position }),
            value: r ? formatDeg(r.measurement.value) : 'offen',
            detail: r ? `${STATUS_LABELS[r.measurement.status]} · ${formatDate(r.createdAt)}` : 'noch nicht gemessen',
          };
        })}
      />

      <section className="flow-section">
        <h2>Links gegen rechts</h2>
        <ul className="facts">
          {axleSummaries(records, envId).map((a) => (
            <li key={a.axle}>
              <span>{AXLE_LABELS[a.axle]}</span>
              <strong>
                {a.differenceDeg === null
                  ? 'eine Seite fehlt'
                  : `${formatDeg(Math.abs(a.differenceDeg))} ${
                      a.differenceDeg === 0 ? 'gleich' : a.differenceDeg < 0 ? 'links negativer' : 'rechts negativer'
                    }`}
              </strong>
            </li>
          ))}
        </ul>
        <p className="hint">
          Der Unterschied ergibt sich aus den Mittelwerten; die Spannweite der einzelnen Messungen ist darin nicht
          enthalten. Die Werte ersetzen keine Achsvermessung.
        </p>
      </section>
    </>
  );
}
