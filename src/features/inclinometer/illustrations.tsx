/**
 * Schematische, animierte Skizzen für die Mess- und Kalibrierschritte.
 * Bei „Bewegung reduzieren“ zeigen sie den Endzustand ohne Animation (siehe app.css).
 */
import { useState, type ReactNode } from 'react';

const W = 56;
const H = 112;

/** iPhone von vorn: Bildschirm und Oberkanten-Markierung */
function PhoneFront({ x, y, highlightRight = false }: { x: number; y: number; highlightRight?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} rx={9} className="ill-phone" />
      <rect x={x + 4} y={y + 4} width={W - 8} height={H - 8} rx={6} className="ill-screen" />
      <rect x={x + W / 2 - 9} y={y + 7} width={18} height={5} rx={2.5} className="ill-notch" />
      <path d={`M${x + W / 2} ${y + 24} l-7 9 h14 z`} className="ill-accent-fill" />
      <text x={x + W / 2} y={y + 46} className="ill-small" textAnchor="middle">
        oben
      </text>
      {highlightRight && <line x1={x + W} y1={y + 10} x2={x + W} y2={y + H - 10} className="ill-edge" />}
    </g>
  );
}

/** iPhone von hinten (oben = oben): Kamera links oben */
function PhoneBack({ x, y, cameraRight = false }: { x: number; y: number; cameraRight?: boolean }) {
  const cx = cameraRight ? x + W - 26 : x + 6;
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} rx={9} className="ill-phone-back" />
      <rect x={cx} y={y + 6} width={20} height={20} rx={5} className="ill-camera" />
      <circle cx={cx + 6} cy={y + 12} r={3} className="ill-lens" />
      <circle cx={cx + 14} cy={y + 20} r={3} className="ill-lens" />
    </g>
  );
}

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <svg viewBox="0 0 240 200" className="illustration-svg" role="img" aria-label={caption}>
      <title>{caption}</title>
      {children}
    </svg>
  );
}

function Tape({ x, y }: { x: number; y: number }) {
  return <rect x={x} y={y} width={18} height={8} rx={1} className="ill-tape" />;
}

export function DirectionBaseIllustration() {
  return (
    <Frame caption="iPhone hochkant und gerade halten, Bildschirm zu dir">
      <line x1={120} y1={10} x2={120} y2={190} className="ill-plumb" />
      <PhoneFront x={92} y={44} />
      <text x={128} y={186} className="ill-small">
        senkrecht
      </text>
    </Frame>
  );
}

export function DirectionTiltIllustration() {
  return (
    <Frame caption="Oberkante nach rechts kippen">
      <line x1={120} y1={10} x2={120} y2={190} className="ill-plumb" />
      <g className="ill-anim-tilt">
        <PhoneFront x={92} y={44} />
      </g>
      <path d="M150 40 q22 8 30 28" className="ill-arrow" markerEnd="url(#arrowhead)" />
      <text x={150} y={30} className="ill-small">
        ca. 15° nach rechts
      </text>
      <ArrowDefs />
    </Frame>
  );
}

/** Vom Auftraggeber gelieferte Grafiken (public/calibration, Herkunft: assets/calibration/README.md) */
export function EdgeAIllustration() {
  return (
    <img
      src="/calibration/01-position-aufrecht.svg"
      className="illustration-img"
      alt="Position 1 von 2: iPhone aufrecht, Display nach vorn, rechte Gehäusekante am Türrahmen"
    />
  );
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function EdgeBIllustration() {
  const [showRotation, setShowRotation] = useState(false);
  const reduced = prefersReducedMotion();
  return (
    <>
      {showRotation && !reduced ? (
        <img
          src="/calibration/02a-drehbewegung.gif"
          className="illustration-img"
          alt="Beispiel der Drehbewegung: 180° um die Querachse, gleiche Gehäusekante bleibt am Rahmen"
        />
      ) : (
        <img
          src="/calibration/02-position-kopfueber.svg"
          className="illustration-img"
          alt="Position 2 von 2: iPhone kopfüber, Rückseite nach vorn, gleiche Gehäusekante am Türrahmen"
        />
      )}
      {!reduced && (
        <button type="button" className="link-button illustration-toggle" onClick={() => setShowRotation((v) => !v)}>
          {showRotation ? 'Zielposition zeigen' : 'Drehung zeigen'}
        </button>
      )}
    </>
  );
}

function Table() {
  return <rect x={20} y={10} width={200} height={180} rx={6} className="ill-table" />;
}

export function FlatAIllustration() {
  return (
    <Frame caption="Bildschirm nach unten auf den Tisch zwischen die Markierungen legen">
      <Table />
      <Tape x={76} y={34} />
      <Tape x={146} y={158} />
      <PhoneBack x={92} y={44} />
      <path d="M120 40 v-22" className="ill-arrow" markerEnd="url(#arrowhead)" />
      <text x={128} y={26} className="ill-small">
        Oberkante
      </text>
      <text x={26} y={184} className="ill-small">
        Bildschirm unten · Ansicht von oben
      </text>
      <ArrowDefs />
    </Frame>
  );
}

export function FlatBIllustration() {
  return (
    <Frame caption="Um 180° drehen und wieder zwischen die Markierungen legen, Bildschirm unten">
      <Table />
      <Tape x={76} y={34} />
      <Tape x={146} y={158} />
      <g className="ill-anim-spin">
        <PhoneBack x={92} y={44} />
        <path d="M120 40 v-22" className="ill-arrow" />
      </g>
      <text x={26} y={184} className="ill-small">
        um 180° drehen · gleiche Stelle
      </text>
    </Frame>
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker id="arrowhead" viewBox="0 0 10 10" refX={6} refY={5} markerWidth={6} markerHeight={6} orient="auto">
        <path d="M0 0 L10 5 L0 10 z" className="ill-accent-fill" />
      </marker>
    </defs>
  );
}
