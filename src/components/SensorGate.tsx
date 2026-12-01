import type { ReactNode } from 'react';
import { useAppState } from '../app/AppState';

export const SENSOR_STATE_TEXT = {
  unsupported: 'Dieser Browser bietet keinen Bewegungssensor.',
  idle: 'Der Bewegungssensor ist noch nicht aktiviert.',
  requesting: 'Warte auf Freigabe …',
  active: 'Bewegungssensor aktiv.',
  no_data: 'Kein Sensor liefert Daten (z. B. am Computer). Bitte auf dem Smartphone öffnen.',
  denied: 'Zugriff verweigert. In den Safari-Einstellungen „Bewegung & Ausrichtung“ erlauben und Seite neu laden.',
} as const;

/** Zeigt die Sensor-Freigabe, solange der Sensor nicht aktiv ist; sonst den Inhalt. */
export function SensorGate({ children }: { children: ReactNode }) {
  const { motion } = useAppState();
  if (motion.state === 'active') return <>{children}</>;
  const canStart = motion.state === 'idle' || motion.state === 'no_data';
  return (
    <div className="card callout">
      <h2>Bewegungssensor aktivieren</h2>
      <p>{SENSOR_STATE_TEXT[motion.state]}</p>
      {canStart && (
        <button type="button" className="primary-action" onClick={() => void motion.start()}>
          Sensor aktivieren
        </button>
      )}
    </div>
  );
}
