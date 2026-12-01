import { describe, expect, it } from 'vitest';
import { parseRoute, routeHref, tabOf } from '../../src/app/router';
import {
  axleSummaries,
  formatDeg,
  groupByEnvironment,
  latestRecordFor,
  nextUnmeasured,
} from '../../src/app/summary';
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
    expect(parseRoute('#/zusammenfassung')).toEqual({ name: 'summary' });
    expect(tabOf({ name: 'summary' })).toBe('measure');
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

function record(
  id: string,
  position: CamberRecord['wheelPosition'],
  env: string | null,
  createdAt: string,
  value = -1,
): CamberRecord {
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
    measurement: { value, unit: 'deg', source: 'measured', status: 'uncertain', uncertainty: null, evidenceIds: [] },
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

describe('Fortschritt und Zusammenfassung', () => {
  const at = (id: string, p: CamberRecord['wheelPosition'], v: number) => record(id, p, 'g', `2026-12-01T10:0${id}:00Z`, v);

  it('schlägt das nächste ungemessene Rad im Uhrzeigersinn vor', () => {
    expect(nextUnmeasured([], 'FL', 'g')).toBe('FR');
    expect(nextUnmeasured([at('1', 'FR', -1)], 'FL', 'g')).toBe('RR');
    expect(nextUnmeasured([at('1', 'FR', -1), at('2', 'RR', -1)], 'RL', 'g')).toBe('FL');
    const all = (['FL', 'FR', 'RR', 'RL'] as const).map((p, i) => at(String(i), p, -1));
    expect(nextUnmeasured(all, 'RL', 'g')).toBeNull();
  });

  it('Messungen an anderem Standort zählen nicht als gemessen', () => {
    expect(nextUnmeasured([record('x', 'FR', 'anderer', '2026-12-01T10:00:00Z')], 'FL', 'g')).toBe('FR');
  });

  it('berechnet den Unterschied links minus rechts je Achse', () => {
    const [front, rear] = axleSummaries([at('1', 'FL', -1.9), at('2', 'FR', -1.6), at('3', 'RL', -1.2)], 'g');
    expect(front?.differenceDeg).toBeCloseTo(-0.3, 9);
    expect(rear?.differenceDeg).toBeNull();
    expect(rear?.right).toBeNull();
  });
});
