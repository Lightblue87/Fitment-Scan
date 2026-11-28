import { useState } from 'react';
import { CameraSpike } from '../features/camera/CameraSpike';
import { InclinometerScreen } from '../features/inclinometer/InclinometerScreen';

type Tab = 'inclinometer' | 'camera';

/**
 * Phase-0-Shell. Bewusst ohne Scan-Messergebnisse oder Demodaten, solange die
 * Messbarkeit nicht nachgewiesen ist (CLAUDE.md, Abschnitt 1).
 */
export function App() {
  const [tab, setTab] = useState<Tab>('inclinometer');
  return (
    <main className="app">
      <header>
        <h1>
          <img src="/icons/icon-192.png" alt="" width={36} height={36} className="logo" />
          <span>
            Fitment<span className="accent">Scan</span>
          </span>
        </h1>
        <p className="tagline">Scan. Calculate. Fit.</p>
        <p className="status">Phase 0 – technischer Spike. Keine Funktion ist bisher gegen eine Referenz validiert.</p>
      </header>
      <nav className="tabs" aria-label="Bereiche">
        <button type="button" aria-pressed={tab === 'inclinometer'} onClick={() => setTab('inclinometer')}>
          Sturz (Neigungssensor)
        </button>
        <button type="button" aria-pressed={tab === 'camera'} onClick={() => setTab('camera')}>
          Kamera-Spike
        </button>
      </nav>
      {tab === 'inclinometer' ? <InclinometerScreen /> : <CameraSpike />}
    </main>
  );
}
