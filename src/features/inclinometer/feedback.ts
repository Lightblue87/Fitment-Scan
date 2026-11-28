/**
 * Akustische und haptische Rückmeldung, damit die Messung auch ohne Blick auf den
 * Bildschirm verfolgt werden kann (z. B. Bildschirm nach unten).
 * Web Audio muss durch eine Nutzeraktion freigeschaltet werden (`unlock`).
 * Auf dem iPhone kann der Stummschalter die Töne unterdrücken; vibrate() gibt es dort nicht.
 */
let ctx: AudioContext | null = null;

function audioContextClass(): typeof AudioContext | undefined {
  const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  return w.AudioContext ?? w.webkitAudioContext;
}

function tone(frequencyHz: number, durationMs: number, delayS = 0): void {
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delayS;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequencyHz;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.3, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationMs / 1000 + 0.02);
  } catch {
    // Audio nicht verfügbar: Rückmeldung entfällt
  }
}

function vibrate(pattern: number | number[]): void {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // nicht unterstützt
  }
}

export const feedback = {
  unlock(): void {
    try {
      if (!ctx) {
        const C = audioContextClass();
        if (C) ctx = new C();
      }
      void ctx?.resume();
    } catch {
      ctx = null;
    }
  },
  placed(): void {
    tone(660, 90);
  },
  tick(): void {
    tone(880, 90);
    vibrate(30);
  },
  measuring(): void {
    tone(1320, 70);
  },
  done(): void {
    tone(1320, 120);
    tone(1760, 180, 0.15);
    vibrate([60, 60, 60]);
  },
  error(): void {
    tone(300, 350);
    vibrate(300);
  },
};
