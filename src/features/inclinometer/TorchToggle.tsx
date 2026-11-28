import { useSyncExternalStore } from 'react';
import { torchSignal } from './torch';

const STATUS_TEXT = {
  off: 'Kamera aus – startet beim nächsten Messen.',
  starting: 'Kamera wird gestartet …',
  ready: 'Blitz bereit.',
  unsupported: 'Dieses Gerät bzw. dieser Browser kann den Blitz nicht schalten.',
  denied: 'Kamerazugriff verweigert. In den Einstellungen erlauben.',
} as const;

/** Schalter für Blitz-Signale; Einschalten fragt die Kamerafreigabe an. */
export function TorchToggle() {
  const { enabled, status } = useSyncExternalStore(torchSignal.subscribe, torchSignal.getSnapshot);
  return (
    <div className="torch-toggle">
      <label>
        <input type="checkbox" checked={enabled} onChange={(e) => torchSignal.setEnabled(e.target.checked)} /> Blitz als
        Signal (bei Stummschaltung oder Bildschirm unten)
      </label>
      {enabled && <p className="hint">{STATUS_TEXT[status]}</p>}
      {enabled && status === 'ready' && (
        <button type="button" className="link-button" onClick={() => torchSignal.pattern([[400, 200], [400, 0]])}>
          Blitz testen
        </button>
      )}
    </div>
  );
}
