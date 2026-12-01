import { describe, expect, it } from 'vitest';
import { parseRoute, routeHref, tabOf } from '../../src/app/router';
import { formatDeg, groupByEnvironment, latestRecordFor } from '../../src/app/summary';
import type { CamberRecord } from '../../src/storage/inclinometerStore';

describe('Router', () => {
  it('übersetzt Hashes in Routen und zurück', () => {
    expect(parseRoute('')).toEqual({ name: 'home' });
    expect(parseRoute('#/')).toEqual({ name: 'home' });
    expect(parseRoute('#/messen')).toEqual({ name: 'measure' });
    expect(parseRoute('#/messen/RL')).toEqual({ name: 'wheel', position: 'RL' });
    expect(parseRoute('#/verlauf')).toEqual({ name: 'history' });
    expect(parseRoute('#/kalibrierung')).toEqual({ name: 'calibration' });
    expect(routeHref({ name: 'wheel', position: 'FR' })).toBe('#/messen/FR');
  });

  it('fängt Unbekanntes ab', () => {
    expect(parseRoute('#/messen/XX')).toEqual({ name: 'measure' });
    expect(parseRoute('#/gibtsnicht')).toEqual({ name: 'home' });
  });

  it('ordnet Unterseiten dem richtigen Reiter zu', () => {
    expect(tabOf({ name: 'wheel', position: 'FL' })).toBe('measure');
    expect(tabOf({ name: 'calibration' })).toBe('more');
  });
});

function record(id: string, position: CamberRecord['wheelPosition'], env: string | null, createdAt: string): CamberRecord {
  return {
    schemaVersion: 1,
    id,
    createdAt,
    wheelPosition: position,
    environmentId: env,
    environmentLabel: env,
    calibrationId: 'c',
    repetitionsDeg: [1],
    offsetDeviationsDeg: [null],
    measurement: { value: -1, unit: 'deg', source: 'measured', status: 'uncertain', uncertainty: null, evidenceIds: [] },
  };
}

describe('Übersichten', () => {
  const records = [
    record('a', 'FL', 'garage', '2026-11-30T10:00:00Z'),
    record('b', 'FL', 'halle', '2026-12-01T10:00:00Z'),
    record('c', 'FR', null, '2026-12-01T11:00:00Z'),
  ];

  it('bevorzugt die neueste Messung am aktuellen Standort', () => {
    expect(latestRecordFor(records, 'FL', 'garage')?.id).toBe('a');
    expect(latestRecordFor(records, 'FL', null)?.id).toBe('b');
    expect(latestRecordFor(records, 'RR', null)).toBeNull();
  });

  it('gruppiert nach Standort, neueste zuerst', () => {
    const groups = groupByEnvironment(records);
    expect(groups.map((g) => g.key)).toEqual(['none', 'halle', 'garage']);
    expect(groups[0]?.label).toBe('Ohne Bodenmessung');
  });

  it('formatiert Grad deutsch und ohne Scheingenauigkeit bei fehlenden Werten', () => {
    expect(formatDeg(-1.9)).toBe('−1,90°');
    expect(formatDeg(null)).toBe('–');
  });
});
