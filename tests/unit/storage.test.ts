import { beforeEach, describe, expect, it } from 'vitest';
import type { DeviceCalibration } from '../../src/domain/inclinometer/inclinometer';
import { inclinometerStore } from '../../src/storage/inclinometerStore';

// Minimaler localStorage-Ersatz für die Node-Testumgebung
class MemoryStorage {
  private data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const calibration: DeviceCalibration = {
  schemaVersion: 1,
  id: 'cal-1',
  createdAt: '2026-12-01T10:00:00Z',
  label: 'Test',
  pitchSign: 1,
  edgeOffsetDeg: 0.6,
  flatDownOffsetDeg: 0.6,
  maxSampleStdDeg: 0.01,
  gravitySign: 1,
};

describe('Speicherung', () => {
  beforeEach(() => {
    (globalThis as unknown as { window: { localStorage: MemoryStorage } }).window = { localStorage: new MemoryStorage() };
  });

  it('eine gespeicherte Kalibrierung übersteht das Neuladen', () => {
    inclinometerStore.saveCalibration(calibration);
    expect(inclinometerStore.loadCalibration()).toEqual(calibration);
  });

  it('verwirft beschädigte Daten statt sie zu verwenden', () => {
    window.localStorage.setItem('fitmentscan.inclinometer.deviceCalibration.v1', '{"schemaVersion":1,"id":"x"}');
    expect(inclinometerStore.loadCalibration()).toBeNull();
    window.localStorage.setItem('fitmentscan.inclinometer.deviceCalibration.v1', 'kein json');
    expect(inclinometerStore.loadCalibration()).toBeNull();
  });
});
