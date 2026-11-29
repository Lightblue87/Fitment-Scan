/**
 * Anleitungsgrafiken für Kalibrierung, Boden- und Sturzmessung.
 * Alle Dateien wurden vom Auftraggeber geliefert und geprüft
 * (Herkunft und Geometrie: assets/calibration, assets/boden, assets/sturz – jeweils README.md).
 *
 * Bewegungsschritte zeigen standardmäßig die Animation (GIF) und lassen sich auf die
 * statische Zielposition umschalten. Bei „Bewegung reduzieren“ nur die statische Grafik.
 */
import { useState } from 'react';

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

interface GuideImageProps {
  /** Statische Grafik bzw. Zielposition (SVG) */
  still: string;
  /** Optionale Bewegungsanleitung (GIF) */
  animation?: string;
  alt: string;
}

export function GuideImage({ still, animation, alt }: GuideImageProps) {
  const reduced = prefersReducedMotion();
  const canAnimate = animation !== undefined && !reduced;
  const [showAnimation, setShowAnimation] = useState(canAnimate);
  const src = canAnimate && showAnimation ? animation : still;
  return (
    <>
      <img src={src} className="illustration-img" alt={alt} />
      {/* Platz immer reservieren, damit Knöpfe darunter zwischen den Schritten nicht springen */}
      {canAnimate ? (
        <button type="button" className="link-button illustration-toggle" onClick={() => setShowAnimation((v) => !v)}>
          {showAnimation ? 'Zielposition zeigen' : 'Bewegung zeigen'}
        </button>
      ) : (
        <span className="illustration-toggle illustration-toggle-spacer" aria-hidden="true" />
      )}
    </>
  );
}

// ---------- Kalibrierung ----------

export const DirectionBaseIllustration = () => (
  <GuideImage still="/calibration/k1-gerade.svg" alt="Schritt 1: iPhone hochkant und senkrecht, Display zum Nutzer" />
);

export const DirectionTiltIllustration = () => (
  <GuideImage
    still="/calibration/k2-kippen.svg"
    animation="/calibration/k2-kippen.gif"
    alt="Schritt 2: Oberkante um etwa 15 Grad nach rechts kippen, Drehpunkt Mitte der Unterkante"
  />
);

export const EdgeAIllustration = () => (
  <GuideImage
    still="/calibration/01-position-aufrecht.svg"
    alt="Schritt 3: iPhone aufrecht, Display nach vorn, rechte Gehäusekante am Türrahmen"
  />
);

export const EdgeBIllustration = () => (
  <GuideImage
    still="/calibration/02-position-kopfueber.svg"
    animation="/calibration/02a-drehbewegung.gif"
    alt="Schritt 4: 180 Grad über die Querachse drehen, gleiche Gehäusekante am Türrahmen, Rückseite nach vorn"
  />
);

export const FlatAIllustration = () => (
  <GuideImage
    still="/calibration/k5-ablegen.svg"
    alt="Schritt 5: Display nach unten zwischen zwei Klebestreifen auf den Tisch legen, Oberkante oben"
  />
);

export const FlatBIllustration = () => (
  <GuideImage
    still="/calibration/k6-drehen.svg"
    animation="/calibration/k6-drehen.gif"
    alt="Schritt 6: um 180 Grad in der Tischebene drehen und wieder zwischen die Markierungen legen"
  />
);

// ---------- Bodenneigung ----------

export const GroundAIllustration = () => (
  <GuideImage
    still="/boden/b1-boden-a.svg"
    alt="Lage A: Lineal quer zum Fahrzeug neben dem Reifen, iPhone mit Display nach unten, Oberkante zum Fahrzeug"
  />
);

export const GroundBIllustration = () => (
  <GuideImage
    still="/boden/b2-boden-b.svg"
    animation="/boden/b2-boden-b.gif"
    alt="Lage B: um 180 Grad um die Hochachse gedreht, Oberkante vom Fahrzeug weg, Display bleibt unten"
  />
);

// ---------- Sturz ----------

export const CamberAIllustration = () => (
  <GuideImage
    still="/sturz/s1-sturz-a.svg"
    alt="Lage A: Lineal an den Felgenhörnern, iPhone mit der rechten Kante am Lineal, Display zum Nutzer, Oberkante oben"
  />
);

export const CamberBIllustration = () => (
  <GuideImage
    still="/sturz/s2-sturz-b.svg"
    animation="/sturz/s2-sturz-b.gif"
    alt="Lage B: 180 Grad über die Querachse gedreht, gleiche Kante am Lineal, kopfüber, Rückseite zum Nutzer"
  />
);

export const StandingPositionIllustration = () => (
  <GuideImage
    still="/sturz/s3-seiten.svg"
    alt="Standort je Rad: links hinter dem Rad mit Blick nach vorn, rechts vor dem Rad mit Blick nach hinten"
  />
);
