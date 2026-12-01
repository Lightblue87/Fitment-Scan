import type { DeviceCalibration } from '../domain/inclinometer/inclinometer';
import type { Measurement, WheelPosition } from '../domain/measurement/types';
import { readJson, removeKey, writeJson } from './localStore';

const KEYS = {
  calibration: 'inclinometer.deviceCalibration.v1',
  environment: 'inclinometer.environment.v1',
  camber: 'inclinometer.camberRecords.v1',
} as const;

export interface EnvironmentCalibration {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  label: string;
  /** Bodenanstieg zum Fahrzeug hin je Radposition (Grad); fehlend = nicht gemessen */
  groundRiseTowardVehicleDeg: Partial<Record<WheelPosition, number>>;
}

export interface CamberRecord {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  wheelPosition: WheelPosition;
  environmentId: string | null;
  environmentLabel: string | null;
  calibrationId: string;
  repetitionsDeg: number[];
  /** Abweichung vom kalibrierten Versatz je Wiederholung; null = nicht vergleichbar */
  offsetDeviationsDeg: (number | null)[];
  measurement: Measurement;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isCalibration(v: unknown): v is DeviceCalibration {
  return (
    isObject(v) &&
    v.schemaVersion === 1 &&
    typeof v.id === 'string' &&
    (v.pitchSign === 1 || v.pitchSign === -1) &&
    typeof v.edgeOffsetDeg === 'number' &&
    Number.isFinite(v.edgeOffsetDeg)
  );
}

function isEnvironment(v: unknown): v is EnvironmentCalibration {
  return isObject(v) && v.schemaVersion === 1 && typeof v.id === 'string' && isObject(v.groundRiseTowardVehicleDeg);
}

function isCamberList(v: unknown): v is CamberRecord[] {
  return Array.isArray(v) && v.every((r) => isObject(r) && r.schemaVersion === 1 && isObject(r.measurement));
}

export const inclinometerStore = {
  loadCalibration: () => readJson(KEYS.calibration, isCalibration),
  saveCalibration: (c: DeviceCalibration) => writeJson(KEYS.calibration, c),
  clearCalibration: () => removeKey(KEYS.calibration),

  loadEnvironment: () => readJson(KEYS.environment, isEnvironment),
  saveEnvironment: (e: EnvironmentCalibration) => writeJson(KEYS.environment, e),
  clearEnvironment: () => removeKey(KEYS.environment),

  loadCamberRecords: () => readJson(KEYS.camber, isCamberList) ?? [],
  saveCamberRecords: (records: CamberRecord[]) => writeJson(KEYS.camber, records),
};

export function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
