import type { ReactNode } from 'react';
import { useAppState } from '../app/AppState';

export const SENSOR_STATE_TEXT = {
  unsupported: 'Dieser Browser bietet keinen Bewegungssensor.',
  idle: 'Wird beim ersten Messen freigegeben.',
  requesting: 'Warte auf Freigabe …',
  active: 'Bewegungssensor aktiv.',
  no_data: 'Kein Sensor liefert Daten (z. B. am Computer). Bitte auf dem Smartphone öffnen.',
  denied: 'Zugriff verweigert. In den Safari-Einstellungen „Bewegung & Ausrichtung“ erlauben und Seite neu laden.',
} as const;

/**
 * Lässt die Messung durch, solange der Sensor nutzbar ist oder beim ersten Tipp freigegeben
 * werden kann. Nur wenn er fehlt oder abgelehnt wurde, erscheint stattdessen ein Hinweis.
 */
export function SensorGate({ children }: { children: ReactNode }) {
  const { motion } = useAppState();
  if (motion.state !== 'unsupported' && motion.state !== 'denied') return <>{children}</>;
  return (
    <div className="card callout">
      <h2>Bewegungssensor nicht verfügbar</h2>
      <p>{SENSOR_STATE_TEXT[motion.state]}</p>
    </div>
  );
}
