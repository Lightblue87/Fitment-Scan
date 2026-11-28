/**
 * Plattformneutrale Messwert-Typen (CLAUDE.md, Abschnitt 11).
 * `null` bedeutet unbekannt, niemals 0 als Ersatzwert.
 */
export type WheelPosition = 'FL' | 'FR' | 'RL' | 'RR';
export type Source = 'measured' | 'derived' | 'user_input' | 'nominal' | 'synthetic';
export type MeasureStatus = 'valid' | 'estimated' | 'uncertain' | 'not_observed' | 'invalid';

export interface Measurement {
  value: number | null;
  unit: 'mm' | 'deg' | 'px';
  source: Source;
  status: MeasureStatus;
  uncertainty: { lower: number; upper: number; method: string } | null;
  calibrationId?: string;
  evidenceIds: string[];
  notes?: string;
}

export const WHEEL_POSITIONS: readonly WheelPosition[] = ['FL', 'FR', 'RL', 'RR'];

export const WHEEL_POSITION_LABELS: Record<WheelPosition, string> = {
  FL: 'vorne links',
  FR: 'vorne rechts',
  RL: 'hinten links',
  RR: 'hinten rechts',
};
