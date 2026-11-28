/**
 * Reine, deterministische Fitment-Mathematik (CLAUDE.md, Abschnitt 7).
 *
 * Konventionen:
 * - Längen in mm, Winkel an der Schnittstelle in Grad.
 * - Keine Abhängigkeit von Kamera, React, Browser-APIs oder KI.
 * - Ungültige Eingaben werfen einen RangeError; es werden keine irreführenden Zahlen erzeugt.
 * - `null` bedeutet „unbekannt“, niemals 0 als Ersatzwert.
 */

/** Toleranz für Gleitkomma-Grenzen bei der Ganzzahlrundung (mm bzw. Grad). */
const EPS = 1e-9;

export const MM_PER_INCH = 25.4;

function assertFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} muss eine endliche Zahl sein (erhalten: ${String(value)})`);
  }
}

function assertPositive(name: string, value: number): void {
  assertFinite(name, value);
  if (value <= 0) {
    throw new RangeError(`${name} muss größer als 0 sein (erhalten: ${value})`);
  }
}

function assertNonNegative(name: string, value: number): void {
  assertFinite(name, value);
  if (value < 0) {
    throw new RangeError(`${name} darf nicht negativ sein (erhalten: ${value})`);
  }
}

/** W = Felgenbreite_in_Zoll × 25.4 (nominelle Maulweite, nicht die Außenbreite inkl. Hörner). */
export function nominalRimWidthMm(widthInch: number): number {
  assertPositive('Felgenbreite (Zoll)', widthInch);
  return widthInch * MM_PER_INCH;
}

/** E = ET_mm − Spurplatte_mm (effektive ET pro Rad). */
export function effectiveEt(etMm: number, spacerMm: number): number {
  assertFinite('ET', etMm);
  assertNonNegative('Spurplatte', spacerMm);
  return etMm - spacerMm;
}

export interface EtChangeInput {
  /** Referenzkonfiguration 0 */
  reference: { widthInch: number; etMm: number; spacerMm: number };
  /** Zielkonfiguration 1 */
  target: { widthInch: number; etMm: number; spacerMm: number };
  /** Freier Abstand zur Kotflügel-/Außenreferenz in der Referenzkonfiguration (mm) */
  outerClearanceMm: number;
  /** Freier Innenabstand in der Referenzkonfiguration (mm); null = unbekannt */
  innerClearanceMm: number | null;
}

export interface EtChangeResult {
  halfDeltaWidthMm: number;
  deltaEffectiveEtMm: number;
  /** > 0: mehr Überstand nach außen */
  outerChangeMm: number;
  /** > 0: mehr Platzbedarf innen; null wenn Innenabstand unbekannt */
  innerChangeMm: number | null;
  outerRemainingMm: number;
  innerRemainingMm: number | null;
}

/**
 * Klassischer ET-Vergleich bei gleichem Sturz und vereinfachter (nomineller) Felgengeometrie.
 * Gilt nicht bei Sturzänderung oder Durchmesserwechsel (CLAUDE.md, 7.2).
 */
export function compareEtConfigurations(input: EtChangeInput): EtChangeResult {
  assertNonNegative('Außenabstand', input.outerClearanceMm);
  if (input.innerClearanceMm !== null) {
    assertNonNegative('Innenabstand', input.innerClearanceMm);
  }
  const w0 = nominalRimWidthMm(input.reference.widthInch);
  const w1 = nominalRimWidthMm(input.target.widthInch);
  const e0 = effectiveEt(input.reference.etMm, input.reference.spacerMm);
  const e1 = effectiveEt(input.target.etMm, input.target.spacerMm);

  const halfDeltaWidthMm = (w1 - w0) / 2;
  const deltaEffectiveEtMm = e1 - e0;
  const outerChangeMm = halfDeltaWidthMm - deltaEffectiveEtMm;
  const innerChangeMm = halfDeltaWidthMm + deltaEffectiveEtMm;

  return {
    halfDeltaWidthMm,
    deltaEffectiveEtMm,
    outerChangeMm,
    innerChangeMm: input.innerClearanceMm === null ? null : innerChangeMm,
    outerRemainingMm: input.outerClearanceMm - outerChangeMm,
    innerRemainingMm:
      input.innerClearanceMm === null ? null : input.innerClearanceMm - innerChangeMm,
  };
}

export interface EtWindowInput {
  /** Referenzkonfiguration: Felgenbreite, ET und Spurplatte */
  reference: { widthInch: number; etMm: number; spacerMm: number };
  /** Zielfelgenbreite in Zoll (gleicher Sturz, gleiche Messhöhe, idealisiert) */
  targetWidthInch: number;
  outerClearanceMm: number;
  /** null = Innenabstand unbekannt → nur äußere ET-Grenze */
  innerClearanceMm: number | null;
  /** Statische Zielreserve außen (frei wählbar, keine Sicherheitsnorm) */
  reserveOuterMm: number;
  /** Statische Zielreserve innen */
  reserveInnerMm: number;
  /** Zielspurplatte, um die sich der ET-Bereich nominell verschiebt */
  targetSpacerMm: number;
}

export type EtWindowStatus =
  /** Ober- und Untergrenze bekannt; ggf. kein ganzzahliger Treffer */
  | 'bounded'
  /** Innenabstand unbekannt: nur die äußere Untergrenze ist belastbar */
  | 'outer_bound_only'
  /** Untergrenze liegt über der Obergrenze: kein gemeinsamer statischer Bereich im Modell */
  | 'empty';

export interface EtWindowResult {
  status: EtWindowStatus;
  /** Effektive ET-Grenzen (ohne Zielspurplatte) */
  effectiveMin: number;
  effectiveMax: number | null;
  /** Nominelle ET-Grenzen (mit Zielspurplatte) */
  etMin: number;
  etMax: number | null;
  /** Ganzzahlige Empfehlung: Untergrenze aufgerundet, Obergrenze abgerundet */
  etIntegerMin: number | null;
  etIntegerMax: number | null;
}

/**
 * Rechnerisch möglicher ET-Bereich für gleiche Sturzlage und idealisierte Felgenbreitenänderung
 * (CLAUDE.md, 7.3). Unbekannte Innenabstände erzeugen keine obere Grenze.
 */
export function computeEtWindow(input: EtWindowInput): EtWindowResult {
  assertNonNegative('Außenabstand', input.outerClearanceMm);
  assertNonNegative('Zielreserve außen', input.reserveOuterMm);
  assertNonNegative('Zielreserve innen', input.reserveInnerMm);
  assertNonNegative('Zielspurplatte', input.targetSpacerMm);
  if (input.innerClearanceMm !== null) {
    assertNonNegative('Innenabstand', input.innerClearanceMm);
  }
  const w0 = nominalRimWidthMm(input.reference.widthInch);
  const w1 = nominalRimWidthMm(input.targetWidthInch);
  const e0 = effectiveEt(input.reference.etMm, input.reference.spacerMm);
  const halfDeltaWidthMm = (w1 - w0) / 2;

  const effectiveMin =
    e0 + halfDeltaWidthMm - input.outerClearanceMm + input.reserveOuterMm;
  const effectiveMax =
    input.innerClearanceMm === null
      ? null
      : e0 - halfDeltaWidthMm + input.innerClearanceMm - input.reserveInnerMm;

  const etMin = effectiveMin + input.targetSpacerMm;
  const etMax = effectiveMax === null ? null : effectiveMax + input.targetSpacerMm;

  let status: EtWindowStatus;
  if (effectiveMax === null) {
    status = 'outer_bound_only';
  } else if (effectiveMin > effectiveMax) {
    status = 'empty';
  } else {
    status = 'bounded';
  }

  const etIntegerMin = Math.ceil(etMin - EPS);
  const etIntegerMax = etMax === null ? null : Math.floor(etMax + EPS);

  return {
    status,
    effectiveMin,
    effectiveMax,
    etMin,
    etMax,
    etIntegerMin,
    etIntegerMax,
  };
}

export interface CamberShiftResult {
  /** Gesamtsturz nach der Verschiebung, Grad */
  totalCamberDeg: number;
  /** Zusätzliche Sturzänderung gegenüber dem Ausgangswert, Grad (negativ = negativer werdend) */
  changeDeg: number;
}

const RAD_PER_DEG = Math.PI / 180;
const DEG_PER_RAD = 180 / Math.PI;

/**
 * Vereinfachte Sturzberechnung für eine idealisierte Radebene an fester Höhe h (CLAUDE.md, 7.4).
 * Gilt nur für den Messpunkt auf dieser Höhe, nicht für Reifenoberfläche oder Kinematik.
 *
 * @param camberDeg0 Ausgangssturz in Grad (negativ = Radoberseite nach innen)
 * @param heightMm   Höhe des Messpunkts über dem Drehpunkt (muss > 0 sein)
 * @param inwardShiftMm Benötigte Verschiebung nach innen (≥ 0)
 */
export function camberForInwardShift(
  camberDeg0: number,
  heightMm: number,
  inwardShiftMm: number,
): CamberShiftResult {
  assertFinite('Ausgangssturz', camberDeg0);
  assertPositive('Messhöhe h', heightMm);
  assertNonNegative('Verschiebung nach innen', inwardShiftMm);

  const tan0 = Math.tan(camberDeg0 * RAD_PER_DEG);
  const tan1 = tan0 - inwardShiftMm / heightMm;
  const totalCamberDeg = Math.atan(tan1) * DEG_PER_RAD;
  return { totalCamberDeg, changeDeg: totalCamberDeg - camberDeg0 };
}

/** Nominelle Reifenflankenhöhe: Breite × Querschnitt / 100 (CLAUDE.md, 7.6). */
export function nominalSidewallHeightMm(sectionWidthMm: number, aspectRatioPct: number): number {
  assertPositive('Reifenbreite', sectionWidthMm);
  assertPositive('Querschnitt', aspectRatioPct);
  return (sectionWidthMm * aspectRatioPct) / 100;
}

/**
 * Nominaler Reifendurchmesser – eine Näherung, kein gemessener Durchmesser unter Last.
 */
export function nominalTireDiameterMm(
  sectionWidthMm: number,
  aspectRatioPct: number,
  rimDiameterInch: number,
): number {
  assertPositive('Felgendurchmesser (Zoll)', rimDiameterInch);
  const sidewall = nominalSidewallHeightMm(sectionWidthMm, aspectRatioPct);
  return rimDiameterInch * MM_PER_INCH + 2 * sidewall;
}

export interface Point2D {
  x: number;
  z: number;
}

/**
 * Starre Rotation eines Punkts im lokalen x/z-Schnitt um einen Pivot (CLAUDE.md, 7.5).
 * Negativer Winkel verschiebt obere Punkte nach innen.
 */
export function rotateAroundPivot(point: Point2D, pivot: Point2D, deltaCamberDeg: number): Point2D {
  assertFinite('Winkel', deltaCamberDeg);
  const rad = deltaCamberDeg * RAD_PER_DEG;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const dx = point.x - pivot.x;
  const dz = point.z - pivot.z;
  return {
    x: pivot.x + dx * c + dz * s,
    z: pivot.z - dx * s + dz * c,
  };
}
