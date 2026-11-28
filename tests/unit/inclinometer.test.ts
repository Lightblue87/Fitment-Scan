import { describe, expect, it } from 'vitest';
import {
  STANDARD_GRAVITY,
  camberFromInclinometer,
  combineRepetitions,
  correctSingleReading,
  inwardTiltFromEdgeAngle,
  isStable,
  pitchSignFromDirectionTest,
  readAngle,
  reversal,
  summarizeSamples,
  type GravityVector,
} from '../../src/domain/inclinometer/inclinometer';

// Synthetische Schwerkraftvektoren mit bekannten Winkeln (keine Gerätedaten).
const RAD = Math.PI / 180;
const g = STANDARD_GRAVITY;

/** Hochkant an der Seitenkante, Oberkante um alpha nach +x gekippt; reversed = Umschlaglage. */
function edge(alphaDeg: number, reversed = false, convention: 1 | -1 = 1): GravityVector {
  const a = alphaDeg * RAD;
  return {
    x: convention * g * -Math.sin(a),
    y: convention * g * (reversed ? -Math.cos(a) : Math.cos(a)),
    z: 0,
  };
}

/** Bildschirm nach unten, Oberkante um beta angehoben; reversed = um 180° gedreht. */
function flatDown(betaDeg: number, reversed = false, convention: 1 | -1 = 1): GravityVector {
  const b = betaDeg * RAD;
  return { x: 0, y: convention * g * (reversed ? -Math.sin(b) : Math.sin(b)), z: convention * g * -Math.cos(b) };
}

/** Simulierter Einbaufehler des Sensors: Drehung um die z-Achse (Haltung edge). */
function misalignZ(v: GravityVector, deltaDeg: number): GravityVector {
  const d = deltaDeg * RAD;
  return { x: v.x * Math.cos(d) - v.y * Math.sin(d), y: v.x * Math.sin(d) + v.y * Math.cos(d), z: v.z };
}

/** Simulierter Einbaufehler des Sensors: Drehung um die x-Achse (Haltung flat_down). */
function misalignX(v: GravityVector, deltaDeg: number): GravityVector {
  const d = deltaDeg * RAD;
  return { x: v.x, y: v.y * Math.cos(d) - v.z * Math.sin(d), z: v.y * Math.sin(d) + v.z * Math.cos(d) };
}

function angle(r: ReturnType<typeof readAngle>): number {
  if (!r.ok) throw new Error(`Ablesung ungültig: ${r.reason}`);
  return r.angleDeg;
}

describe('readAngle', () => {
  it('Seitenkante: positiver Winkel bei Oberkante nach rechts gekippt', () => {
    expect(angle(readAngle('edge', edge(1.5)))).toBeCloseTo(1.5, 9);
    expect(angle(readAngle('edge', edge(-2)))).toBeCloseTo(-2, 9);
  });

  it('Bildschirm unten: positiver Winkel bei angehobener Oberkante', () => {
    expect(angle(readAngle('flat_down', flatDown(0.7)))).toBeCloseTo(0.7, 9);
  });

  it('ist unabhängig vom Vorzeichen der Plattform', () => {
    expect(angle(readAngle('edge', edge(1.5, false, -1)))).toBeCloseTo(1.5, 9);
    expect(angle(readAngle('flat_down', flatDown(0.7, false, -1)))).toBeCloseTo(0.7, 9);
  });

  it('Umschlaglage liefert den negativen Winkel', () => {
    expect(angle(readAngle('edge', edge(1.5, true)))).toBeCloseTo(-1.5, 9);
    expect(angle(readAngle('flat_down', flatDown(0.7, true)))).toBeCloseTo(-0.7, 9);
  });

  it('verwirft Bewegung, falsche Haltung und ungültige Werte', () => {
    expect(readAngle('edge', { x: 0, y: 3, z: 0 })).toEqual({ ok: false, reason: 'not_static' });
    expect(readAngle('edge', flatDown(0))).toEqual({ ok: false, reason: 'wrong_orientation' });
    expect(readAngle('edge', { x: 0, y: 4, z: 9 })).toEqual({ ok: false, reason: 'wrong_orientation' });
    expect(readAngle('flat_down', { x: 0, y: Number.NaN, z: -g })).toEqual({ ok: false, reason: 'not_finite' });
  });
});

describe('Umschlagmessung', () => {
  it('eliminiert einen Sensorversatz (Seitenkante)', () => {
    const offset = 0.8;
    const a = angle(readAngle('edge', misalignZ(edge(1.2), offset)));
    const b = angle(readAngle('edge', misalignZ(edge(1.2, true), offset)));
    const r = reversal(a, b);
    expect(r.angleDeg).toBeCloseTo(1.2, 9);
    expect(Math.abs(r.offsetDeg)).toBeCloseTo(offset, 9);
  });

  it('eliminiert einen Sensorversatz (Bildschirm unten)', () => {
    const a = angle(readAngle('flat_down', misalignX(flatDown(0.4), 0.5)));
    const b = angle(readAngle('flat_down', misalignX(flatDown(0.4, true), 0.5)));
    expect(reversal(a, b).angleDeg).toBeCloseTo(0.4, 9);
  });

  it('kalibrierter Versatz korrigiert eine Einzelablesung', () => {
    const a = angle(readAngle('edge', misalignZ(edge(1.2), 0.8)));
    const b = angle(readAngle('edge', misalignZ(edge(1.2, true), 0.8)));
    const { offsetDeg } = reversal(a, b);
    expect(correctSingleReading(a, offsetDeg, 1)).toBeCloseTo(1.2, 9);
  });

  it('pitchSign kehrt das Ergebnis bei abweichender Achsenrichtung um', () => {
    expect(reversal(-1, 1, -1).angleDeg).toBeCloseTo(1, 9);
  });

  it('anliegende Kante bestimmt die Richtung nach innen', () => {
    expect(inwardTiltFromEdgeAngle(1.2, 'right')).toBeCloseTo(1.2, 9);
    expect(inwardTiltFromEdgeAngle(1.2, 'left')).toBeCloseTo(-1.2, 9);
  });
});

describe('Richtungstest', () => {
  it('erkennt die Kipprichtung und verlangt eine deutliche Bewegung', () => {
    expect(pitchSignFromDirectionTest(0.2, 8)).toBe(1);
    expect(pitchSignFromDirectionTest(0.2, -8)).toBe(-1);
    expect(pitchSignFromDirectionTest(0.2, 1)).toBeNull();
  });
});

describe('Sample-Statistik', () => {
  it('berechnet Mittelwert und Streuung', () => {
    const s = summarizeSamples([1, 2, 3]);
    expect(s.meanDeg).toBeCloseTo(2, 9);
    expect(s.stdDeg).toBeCloseTo(1, 9);
    expect(isStable(s)).toBe(false);
    expect(isStable(summarizeSamples([1, 1.01, 0.99]))).toBe(true);
  });

  it('lehnt zu wenige oder ungültige Samples ab', () => {
    expect(() => summarizeSamples([1])).toThrow(RangeError);
    expect(() => summarizeSamples([1, Number.NaN])).toThrow(RangeError);
  });

  it('Wiederholungen: Streuung erst ab zwei Werten', () => {
    expect(combineRepetitions([1.1]).stdDeg).toBeNull();
    const r = combineRepetitions([1.0, 1.2, 1.1]);
    expect(r.meanDeg).toBeCloseTo(1.1, 9);
    expect(r.minDeg).toBe(1.0);
    expect(r.maxDeg).toBe(1.2);
  });
});

describe('Sturz aus Neigungsmessung', () => {
  it('Radoberseite nach innen ergibt negativen Sturz, Boden wird kompensiert', () => {
    const m = camberFromInclinometer({ wheelTopInwardDeg: [1.0, 1.1, 0.9], groundRiseTowardVehicleDeg: 0.3 });
    expect(m.value).toBeCloseTo(-1.3, 9);
    expect(m.unit).toBe('deg');
    expect(m.source).toBe('measured');
    expect(m.status).toBe('estimated');
    expect(m.uncertainty?.lower).toBeCloseTo(-1.4, 9);
    expect(m.uncertainty?.upper).toBeCloseTo(-1.2, 9);
  });

  it('Rad senkrecht zum geneigten Boden hat Sturz 0', () => {
    // Boden steigt zum Fahrzeug um 0,5° an; Rad kippt mit dem Fahrzeug 0,5° nach außen.
    const m = camberFromInclinometer({ wheelTopInwardDeg: [-0.5, -0.5], groundRiseTowardVehicleDeg: 0.5 });
    expect(m.value).toBeCloseTo(0, 9);
  });

  it('ohne Bodenmessung oder Wiederholung bleibt der Wert unsicher', () => {
    expect(camberFromInclinometer({ wheelTopInwardDeg: [1, 1.1], groundRiseTowardVehicleDeg: null }).status).toBe(
      'uncertain',
    );
    const single = camberFromInclinometer({ wheelTopInwardDeg: [1], groundRiseTowardVehicleDeg: 0 });
    expect(single.status).toBe('uncertain');
    expect(single.uncertainty).toBeNull();
  });
});
