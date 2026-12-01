import type { ReactNode } from 'react';
import { WHEEL_POSITION_LABELS, type WheelPosition } from '../domain/measurement/types';

export interface WheelTile {
  position: WheelPosition;
  /** Hauptwert, z. B. letzter Sturz */
  value: ReactNode;
  /** Zusatzzeile, z. B. Bodenstatus */
  detail?: ReactNode;
  href?: string;
}

const ORDER: WheelPosition[] = ['FL', 'FR', 'RL', 'RR'];

/** Draufsicht: vier Räder um eine schematische Karosserie, Fahrtrichtung nach oben. */
export function WheelGrid({ tiles, compact = false }: { tiles: WheelTile[]; compact?: boolean }) {
  const byPosition = new Map(tiles.map((t) => [t.position, t]));
  return (
    <div className={`wheel-grid${compact ? ' wheel-grid-compact' : ''}`}>
      <div className="wheel-grid-car" aria-hidden="true">
        <span className="wheel-grid-arrow">▲</span>
        <span className="wheel-grid-front">vorn</span>
      </div>
      {ORDER.map((position) => {
        const tile = byPosition.get(position);
        const content = (
          <>
            <span className="wheel-tile-label">{WHEEL_POSITION_LABELS[position]}</span>
            <span className="wheel-tile-value">{tile?.value ?? '–'}</span>
            {tile?.detail && <span className="wheel-tile-detail">{tile.detail}</span>}
          </>
        );
        const className = `wheel-tile wheel-tile-${position}`;
        return tile?.href ? (
          <a key={position} href={tile.href} className={className}>
            {content}
          </a>
        ) : (
          <div key={position} className={className}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
