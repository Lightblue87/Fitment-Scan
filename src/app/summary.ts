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
