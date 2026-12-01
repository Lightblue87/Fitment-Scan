/** Reine Hilfsfunktionen für Übersichten (Start, Radauswahl, Verlauf). */
import type { MeasureStatus, WheelPosition } from '../domain/measurement/types';
import type { CamberRecord, EnvironmentCalibration } from '../storage/inclinometerStore';

/** Neueste Messung für ein Rad, bevorzugt am aktuellen Standort */
export function latestRecordFor(
  records: readonly CamberRecord[],
  position: WheelPosition,
  environmentId: string | null,
): CamberRecord | null {
  const forWheel = records.filter((r) => r.wheelPosition === position);
  const sorted = [...forWheel].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (environmentId !== null) {
    const here = sorted.find((r) => r.environmentId === environmentId);
    if (here) return here;
  }
  return sorted[0] ?? null;
}

export function groundCount(environment: EnvironmentCalibration | null): number {
  return environment ? Object.keys(environment.groundRiseTowardVehicleDeg).length : 0;
}

export interface RecordGroup {
  key: string;
  label: string;
  records: CamberRecord[];
}

/** Messungen nach Standort gruppieren, neueste Gruppe und neueste Messung zuerst */
export function groupByEnvironment(records: readonly CamberRecord[]): RecordGroup[] {
  const groups = new Map<string, RecordGroup>();
  const sorted = [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  for (const r of sorted) {
    const key = r.environmentId ?? 'none';
    const group = groups.get(key) ?? { key, label: r.environmentLabel ?? 'Ohne Bodenmessung', records: [] };
    group.records.push(r);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export const STATUS_LABELS: Record<MeasureStatus, string> = {
  valid: 'gültig',
  estimated: 'geschätzt',
  uncertain: 'unsicher',
  not_observed: 'nicht erfasst',
  invalid: 'ungültig',
};

export function formatDeg(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '–';
  return `${value.toFixed(digits).replace('.', ',').replace('-', '−')}°`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
}

/**
 * Laufreihenfolge um das Fahrzeug: vorne links → vorne rechts → hinten rechts → hinten links.
 * So geht man einmal im Kreis und muss nicht quer über die Fahrzeugmitte.
 */
export const WALK_ORDER: readonly WheelPosition[] = ['FL', 'FR', 'RR', 'RL'];

/** Neueste Messung dieses Rads genau am angegebenen Standort (ohne Rückfall auf andere Standorte) */
export function recordAt(
  records: readonly CamberRecord[],
  position: WheelPosition,
  environmentId: string | null,
): CamberRecord | null {
  if (environmentId === null) return null;
  const here = records
    .filter((r) => r.wheelPosition === position && r.environmentId === environmentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return here[0] ?? null;
}

/** Nächstes noch nicht gemessenes Rad in Laufreihenfolge nach `current`; null, wenn alle gemessen sind */
export function nextUnmeasured(
  records: readonly CamberRecord[],
  current: WheelPosition,
  environmentId: string | null,
): WheelPosition | null {
  const start = WALK_ORDER.indexOf(current);
  for (let i = 1; i <= WALK_ORDER.length; i++) {
    const candidate = WALK_ORDER[(start + i) % WALK_ORDER.length];
    if (candidate !== undefined && recordAt(records, candidate, environmentId) === null) return candidate;
  }
  return null;
}

export interface AxleSummary {
  axle: 'front' | 'rear';
  left: CamberRecord | null;
  right: CamberRecord | null;
  /** Sturz links minus rechts; null, wenn eine Seite fehlt */
  differenceDeg: number | null;
}

/** Links/rechts je Achse am Standort vergleichen */
export function axleSummaries(records: readonly CamberRecord[], environmentId: string | null): AxleSummary[] {
  const pair = (axle: AxleSummary['axle'], l: WheelPosition, r: WheelPosition): AxleSummary => {
    const left = recordAt(records, l, environmentId);
    const right = recordAt(records, r, environmentId);
    const lv = left?.measurement.value ?? null;
    const rv = right?.measurement.value ?? null;
    return { axle, left, right, differenceDeg: lv !== null && rv !== null ? lv - rv : null };
  };
  return [pair('front', 'FL', 'FR'), pair('rear', 'RL', 'RR')];
}
