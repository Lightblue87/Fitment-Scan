import { CameraSpike } from '../features/camera/CameraSpike';

/**
 * Phase-0-Shell. Bewusst ohne Messergebnisse, Demodaten oder Fitment-UI,
 * solange die Messbarkeit nicht nachgewiesen ist (CLAUDE.md, Abschnitt 1).
 */
export function App() {
  return (
    <main className="app">
      <header>
        <h1>FitmentScan</h1>
        <p className="tagline">Scan. Calculate. Fit.</p>
        <p className="status">
          Phase 0 – Kamera-Spike. Keine Vermessung aktiv; alle Werte sind nicht gemessen.
        </p>
      </header>
      <CameraSpike />
    </main>
  );
}
