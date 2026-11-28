import { describe, expect, it } from 'vitest';
import {
  camberForInwardShift,
  compareEtConfigurations,
  computeEtWindow,
  nominalRimWidthMm,
  nominalSidewallHeightMm,
  nominalTireDiameterMm,
  rotateAroundPivot,
} from '../../src/domain/fitment/fitment';

// Referenzfälle aus CLAUDE.md, Abschnitt 13.1 (synthetisch, keine Fahrzeugdaten).
const NINE_J = 9;
const TEN_J = 10;
const TWELVE_J = 12;

describe('Felgenbreite und Reifenmodell', () => {
  it('rechnet Zoll in nominelle Maulweite mm um', () => {
    expect(nominalRimWidthMm(9)).toBeCloseTo(228.6, 6);
    expect(nominalRimWidthMm(10)).toBeCloseTo(254, 6);
  });

  it('Reifen 255/30 R20: Flankenhöhe 76,5 mm, Durchmesser 661 mm', () => {
    expect(nominalSidewallHeightMm(255, 30)).toBeCloseTo(76.5, 6);
    expect(nominalTireDiameterMm(255, 30, 20)).toBeCloseTo(661, 6);
  });
});

describe('Klassischer ET-Vergleich (7.2)', () => {
  const base = { widthInch: NINE_J, etMm: 35, spacerMm: 0 };

  it('identische Räder: Außen-/Innenänderung 0 mm', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: base,
      outerClearanceMm: 12.4,
      innerClearanceMm: 18.2,
    });
    expect(r.outerChangeMm).toBeCloseTo(0, 9);
    expect(r.innerChangeMm).toBeCloseTo(0, 9);
  });

  it('geringere ET 9J ET35 → 9J ET25: außen +10 mm, innen −10 mm', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: { widthInch: NINE_J, etMm: 25, spacerMm: 0 },
      outerClearanceMm: 12.4,
      innerClearanceMm: 18.2,
    });
    expect(r.outerChangeMm).toBeCloseTo(10, 9);
    expect(r.innerChangeMm).toBeCloseTo(-10, 9);
    expect(r.outerRemainingMm).toBeCloseTo(2.4, 9);
    expect(r.innerRemainingMm).toBeCloseTo(28.2, 9);
  });

  it('größere Breite bei gleicher ET: außen +12,7 mm, innen +12,7 mm', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: { widthInch: TEN_J, etMm: 35, spacerMm: 0 },
      outerClearanceMm: 30,
      innerClearanceMm: 30,
    });
    expect(r.outerChangeMm).toBeCloseTo(12.7, 9);
    expect(r.innerChangeMm).toBeCloseTo(12.7, 9);
  });

  it('kombinierter Wechsel 9J ET35 → 10J ET25: außen +22,7 mm, innen +2,7 mm', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: { widthInch: TEN_J, etMm: 25, spacerMm: 0 },
      outerClearanceMm: 30,
      innerClearanceMm: 30,
    });
    expect(r.outerChangeMm).toBeCloseTo(22.7, 9);
    expect(r.innerChangeMm).toBeCloseTo(2.7, 9);
  });

  it('Spurplatte 10 mm bei ET35 entspricht effektiver ET25: außen +10, innen −10 mm', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: { widthInch: NINE_J, etMm: 35, spacerMm: 10 },
      outerClearanceMm: 12.4,
      innerClearanceMm: 18.2,
    });
    expect(r.outerChangeMm).toBeCloseTo(10, 9);
    expect(r.innerChangeMm).toBeCloseTo(-10, 9);
  });

  it('unbekannter Innenabstand: innere Größen bleiben null, nie 0', () => {
    const r = compareEtConfigurations({
      reference: base,
      target: { widthInch: NINE_J, etMm: 25, spacerMm: 0 },
      outerClearanceMm: 12.4,
      innerClearanceMm: null,
    });
    expect(r.innerChangeMm).toBeNull();
    expect(r.innerRemainingMm).toBeNull();
  });

  it('Eingaben ohne Sinn werden abgelehnt', () => {
    expect(() =>
      compareEtConfigurations({
        reference: { widthInch: -9, etMm: 35, spacerMm: 0 },
        target: base,
        outerClearanceMm: 12,
        innerClearanceMm: 18,
      }),
    ).toThrow(RangeError);
    expect(() =>
      compareEtConfigurations({
        reference: base,
        target: { widthInch: NINE_J, etMm: Number.NaN, spacerMm: 0 },
        outerClearanceMm: 12,
        innerClearanceMm: 18,
      }),
    ).toThrow(RangeError);
  });

  it('Monotonie: größere Ziel-ET verschiebt das Rad nach innen (außen Überstand sinkt)', () => {
    let previousOuter = Number.POSITIVE_INFINITY;
    for (let et = 10; et <= 60; et += 1) {
      const r = compareEtConfigurations({
        reference: base,
        target: { widthInch: NINE_J, etMm: et, spacerMm: 0 },
        outerClearanceMm: 12.4,
        innerClearanceMm: 18.2,
      });
      expect(r.outerChangeMm).toBeLessThan(previousOuter);
      previousOuter = r.outerChangeMm;
    }
  });
});

describe('ET-Fenster (7.3)', () => {
  const input = {
    reference: { widthInch: NINE_J, etMm: 35, spacerMm: 0 },
    targetWidthInch: NINE_J,
    outerClearanceMm: 12.4,
    innerClearanceMm: 18.2,
    reserveOuterMm: 5,
    reserveInnerMm: 5,
    targetSpacerMm: 0,
  };

  it('9J ET35, außen 12,4, innen 18,2, Reserve je 5 mm: effektiv 27,6–48,2, ganzzahlig 28–48', () => {
    const r = computeEtWindow(input);
    expect(r.status).toBe('bounded');
    expect(r.effectiveMin).toBeCloseTo(27.6, 9);
    expect(r.effectiveMax).toBeCloseTo(48.2, 9);
    expect(r.etIntegerMin).toBe(28);
    expect(r.etIntegerMax).toBe(48);
  });

  it('mit 5 mm Zielplatte: nominelle ET 32,6–53,2, ganzzahlig 33–53', () => {
    const r = computeEtWindow({ ...input, targetSpacerMm: 5 });
    expect(r.etMin).toBeCloseTo(32.6, 9);
    expect(r.etMax).toBeCloseTo(53.2, 9);
    expect(r.etIntegerMin).toBe(33);
    expect(r.etIntegerMax).toBe(53);
  });

  it('unmögliche Kombination (12J, Reserve je 5 mm): kein gemeinsamer Bereich', () => {
    const r = computeEtWindow({ ...input, targetWidthInch: TWELVE_J });
    expect(r.status).toBe('empty');
  });

  it('unbekannter Innenabstand: nur äußere Grenze, kein vollständiger Bereich', () => {
    const r = computeEtWindow({ ...input, innerClearanceMm: null });
    expect(r.status).toBe('outer_bound_only');
    expect(r.effectiveMax).toBeNull();
    expect(r.etIntegerMax).toBeNull();
    expect(r.etIntegerMin).toBe(28);
  });

  it('Grenzen werden nie über Gleitkomma-Rauschen verschoben', () => {
    // Exakt ganzzahlige Grenze darf nicht um 1 verrutschen.
    const r = computeEtWindow({
      ...input,
      outerClearanceMm: 12,
      reserveOuterMm: 5,
      innerClearanceMm: 20,
      reserveInnerMm: 5,
    });
    expect(r.effectiveMin).toBeCloseTo(28, 9);
    expect(r.etIntegerMin).toBe(28);
  });

  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => computeEtWindow({ ...input, outerClearanceMm: Number.NaN })).toThrow(RangeError);
    expect(() => computeEtWindow({ ...input, reference: { ...input.reference, widthInch: 0 } })).toThrow(
      RangeError,
    );
  });
});

describe('Vereinfachte Sturzberechnung (7.4)', () => {
  it('10 mm nach innen bei h = 300 mm, Ausgang −1,5°: ca. −3,41° Gesamtsturz, Änderung ca. −1,91°', () => {
    const r = camberForInwardShift(-1.5, 300, 10);
    expect(r.totalCamberDeg).toBeCloseTo(-3.406, 2);
    expect(r.changeDeg).toBeCloseTo(-1.906, 2);
  });

  it('ohne Verschiebung bleibt der Sturz unverändert', () => {
    const r = camberForInwardShift(-1.5, 300, 0);
    expect(r.totalCamberDeg).toBeCloseTo(-1.5, 9);
    expect(r.changeDeg).toBeCloseTo(0, 9);
  });

  it('h <= 0 wird abgelehnt statt eine willkürliche Zahl zu liefern', () => {
    expect(() => camberForInwardShift(-1.5, 0, 10)).toThrow(RangeError);
    expect(() => camberForInwardShift(-1.5, -300, 10)).toThrow(RangeError);
  });
});

describe('3D-Rotation (7.5)', () => {
  it('inverse Rotation bringt den Punkt innerhalb numerischer Toleranz zurück', () => {
    const p = { x: 120, z: 340 };
    const pivot = { x: 0, z: 300 };
    const rotated = rotateAroundPivot(p, pivot, -2.3);
    const back = rotateAroundPivot(rotated, pivot, 2.3);
    expect(back.x).toBeCloseTo(p.x, 9);
    expect(back.z).toBeCloseTo(p.z, 9);
  });

  it('negativer Winkel verschiebt obere Punkte nach innen (kleineres x)', () => {
    const pivot = { x: 0, z: 0 };
    const top = { x: 0, z: 300 };
    const rotated = rotateAroundPivot(top, pivot, -2);
    expect(rotated.x).toBeLessThan(0);
  });
});
