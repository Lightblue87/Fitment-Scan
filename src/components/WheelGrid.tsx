import type { ReactNode } from 'react';
import { WHEEL_POSITION_LABELS, type WheelPosition } from '../domain/measurement/types';
import { ArrowUpIcon, CheckIcon, ChevronIcon } from './Icons';

export interface WheelTile {
  position: WheelPosition;
  /** Hauptwert, z. B. letzter Sturz */
  value: ReactNode;
  /** Zusatzzeile, z. B. Bodenstatus */
  detail?: ReactNode;
  /** Am aktuellen Standort gemessen: Häkchen statt Leerstelle */
  done?: boolean;
  href?: string;
}

const ORDER: WheelPosition[] = ['FL', 'FR', 'RL', 'RR'];

/**
 * Draufsicht: vier Räder um eine schematische Karosserie, Fahrtrichtung nach oben.
 * Antippbare Kacheln tragen einen Pfeil, gemessene ein Häkchen; Status nie nur über Farbe.
 */
export function WheelGrid({ tiles, compact = false }: { tiles: WheelTile[]; compact?: boolean }) {
  const byPosition = new Map(tiles.map((t) => [t.position, t]));
  return (
    <div className={`wheel-grid${compact ? ' wheel-grid-compact' : ''}`}>
      <div className="wheel-grid-car" aria-hidden="true">
        <ArrowUpIcon />
        <span>vorn</span>
      </div>
      {ORDER.map((position) => {
        const tile = byPosition.get(position);
        const content = (
          <>
            <span className="wheel-tile-head">
              <span className="wheel-tile-label">{WHEEL_POSITION_LABELS[position]}</span>
              {tile?.done && (
                <span className="wheel-tile-done" aria-label="gemessen">
                  <CheckIcon />
                </span>
              )}
            </span>
            <span className="wheel-tile-value">{tile?.value ?? '–'}</span>
            {tile?.detail && <span className="wheel-tile-detail">{tile.detail}</span>}
            {tile?.href && (
              <span className="wheel-tile-chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            )}
          </>
        );
        const className = `wheel-tile wheel-tile-${position}${tile?.done ? ' is-done' : ''}`;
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
