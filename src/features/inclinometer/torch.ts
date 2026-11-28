/**
 * Blitz (Taschenlampe) als Lichtsignal, z. B. wenn der Bildschirm nach unten zeigt oder
 * das iPhone stumm geschaltet ist.
 *
 * Technik: Rückkamera per getUserMedia öffnen und `torch` über applyConstraints schalten.
 * Unterstützung ist geräte- und browserabhängig (Chrome Android; iOS Safari laut WebKit-Bugs
 * ab iOS 17, mit offenen Fehlern beim Auslesen des Zustands). Darum gilt nur ein erfolgreiches
 * applyConstraints als Nachweis; getSettings() wird nicht ausgewertet.
 * Es werden keine Bilder verarbeitet oder gespeichert.
 */
import { readJson, writeJson } from '../../storage/localStore';

export type TorchStatus = 'off' | 'starting' | 'ready' | 'unsupported' | 'denied';

const PREF_KEY = 'settings.torchSignal.v1';

let stream: MediaStream | null = null;
let track: MediaStreamTrack | null = null;
let status: TorchStatus = 'off';
let enabled = readJson(PREF_KEY, (v): v is boolean => typeof v === 'boolean') ?? false;
let queue: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function setStatus(next: TorchStatus) {
  status = next;
  emit();
}

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

async function setTorch(on: boolean): Promise<boolean> {
  if (!track) return false;
  try {
    await track.applyConstraints({ advanced: [{ torch: on } as unknown as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

export const torchSignal = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): { enabled: boolean; status: TorchStatus } {
    return snapshot;
  },

  /** Muss aus einer Nutzeraktion heraus aufgerufen werden (Kamerafreigabe). */
  async start(): Promise<TorchStatus> {
    if (status === 'ready' || status === 'starting') return status;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      return status;
    }
    setStatus('starting');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      track = stream.getVideoTracks()[0] ?? null;
      const caps = (track?.getCapabilities?.() ?? {}) as { torch?: boolean };
      // Manche Browser melden die Fähigkeit nicht; dann entscheidet der Schaltversuch.
      const switched = caps.torch === false ? false : (await setTorch(true)) && (await setTorch(false));
      if (!switched) {
        torchSignal.stop();
        setStatus('unsupported');
        return status;
      }
      setStatus('ready');
    } catch (error) {
      torchSignal.stop();
      setStatus(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'unsupported');
    }
    return status;
  },

  stop(): void {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    track = null;
    if (status === 'ready' || status === 'starting') setStatus('off');
  },

  setEnabled(value: boolean): void {
    enabled = value;
    writeJson(PREF_KEY, value);
    if (value) void torchSignal.start();
    else torchSignal.stop();
    emit();
  },

  /** Startet die Kamera bei Bedarf; aus einer Nutzeraktion heraus aufrufen. */
  ensureStarted(): void {
    if (enabled && status !== 'ready' && status !== 'starting') void torchSignal.start();
  },

  /** Blinkmuster: Liste von [an_ms, aus_ms]; Aufrufe werden nacheinander abgespielt. */
  pattern(steps: Array<[number, number]>): void {
    if (!enabled || status !== 'ready') return;
    queue = queue.then(async () => {
      for (const [onMs, offMs] of steps) {
        await setTorch(true);
        await sleep(onMs);
        await setTorch(false);
        await sleep(offMs);
      }
    });
  },
};

let snapshot: { enabled: boolean; status: TorchStatus } = { enabled, status };
torchSignal.subscribe(() => {
  snapshot = { enabled, status };
});

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) torchSignal.stop();
  });
}
