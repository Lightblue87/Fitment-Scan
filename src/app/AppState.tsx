/**
 * Gemeinsamer App-Zustand: Bewegungssensor, Gerätekalibrierung, Standort und Messungen.
 * Liegt über allen Seiten, damit der Sensor beim Seitenwechsel aktiv bleibt.
 */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DeviceCalibration } from '../domain/inclinometer/inclinometer';
import type { WheelPosition } from '../domain/measurement/types';
import { useDeviceMotion, type DeviceMotion } from '../features/inclinometer/useDeviceMotion';
import {
  inclinometerStore,
  newId,
  type CamberRecord,
  type EnvironmentCalibration,
} from '../storage/inclinometerStore';

interface AppState {
  motion: DeviceMotion;
  calibration: DeviceCalibration | null;
  environment: EnvironmentCalibration | null;
  records: CamberRecord[];
  saveCalibration: (c: DeviceCalibration) => void;
  clearCalibration: () => void;
  /** Standort umbenennen; legt ihn bei Bedarf an */
  renameEnvironment: (label: string) => void;
  /** Neuen Standort beginnen: alle Bodenwerte verwerfen */
  resetEnvironment: () => void;
  saveGround: (position: WheelPosition, riseDeg: number) => void;
  addRecord: (r: CamberRecord) => void;
  deleteRecord: (id: string) => void;
  clearRecords: () => void;
}

const Ctx = createContext<AppState | null>(null);

function createEnvironment(label: string): EnvironmentCalibration {
  return {
    schemaVersion: 1,
    id: newId(),
    createdAt: new Date().toISOString(),
    label: label.trim() || `Standort vom ${new Date().toLocaleDateString('de-DE')}`,
    groundRiseTowardVehicleDeg: {},
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const motion = useDeviceMotion();
  const [calibration, setCalibration] = useState(() => inclinometerStore.loadCalibration());
  const [environment, setEnvironment] = useState(() => inclinometerStore.loadEnvironment());
  const [records, setRecords] = useState(() => inclinometerStore.loadCamberRecords());

  const value = useMemo<AppState>(() => {
    const persistEnvironment = (e: EnvironmentCalibration | null) => {
      if (e) inclinometerStore.saveEnvironment(e);
      else inclinometerStore.clearEnvironment();
      setEnvironment(e);
    };
    const persistRecords = (next: CamberRecord[]) => {
      inclinometerStore.saveCamberRecords(next);
      setRecords(next);
    };
    return {
      motion,
      calibration,
      environment,
      records,
      saveCalibration: (c) => {
        inclinometerStore.saveCalibration(c);
        setCalibration(c);
      },
      clearCalibration: () => {
        inclinometerStore.clearCalibration();
        setCalibration(null);
      },
      renameEnvironment: (label) =>
        persistEnvironment(environment ? { ...environment, label } : createEnvironment(label)),
      resetEnvironment: () => persistEnvironment(null),
      saveGround: (position, riseDeg) => {
        const env = environment ?? createEnvironment('');
        persistEnvironment({
          ...env,
          groundRiseTowardVehicleDeg: { ...env.groundRiseTowardVehicleDeg, [position]: riseDeg },
        });
      },
      addRecord: (r) => persistRecords([r, ...records]),
      deleteRecord: (id) => persistRecords(records.filter((r) => r.id !== id)),
      clearRecords: () => persistRecords([]),
    };
  }, [motion, calibration, environment, records]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(Ctx);
  if (!value) throw new Error('useAppState außerhalb von AppStateProvider');
  return value;
}
