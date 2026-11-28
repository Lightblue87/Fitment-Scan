import { useEffect, useRef, useState } from 'react';
import { detectCameraCapabilities, type CameraCapabilities } from '../../platform/capabilities';

type Status = 'idle' | 'starting' | 'running' | 'error';

/** Übersetzt getUserMedia-Fehler in verständliche Hinweise (CLAUDE.md, 13.3). */
export function describeCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
        return 'Kamerazugriff wurde verweigert. Bitte in den Browser-Einstellungen erlauben.';
      case 'NotFoundError':
        return 'Keine Kamera gefunden.';
      case 'NotReadableError':
        return 'Die Kamera wird von einer anderen App verwendet.';
      case 'OverconstrainedError':
        return 'Die gewünschte Kameraauflösung wird nicht unterstützt.';
      case 'SecurityError':
        return 'Kamera erfordert einen sicheren Kontext (HTTPS).';
      default:
        return `Kamerafehler: ${error.name}`;
    }
  }
  return 'Unbekannter Kamerafehler.';
}

function CapabilityList({ caps }: { caps: CameraCapabilities }) {
  const rows: Array<[string, boolean]> = [
    ['Sicherer Kontext (HTTPS)', caps.secureContext],
    ['getUserMedia verfügbar', caps.hasGetUserMedia],
    ['OffscreenCanvas', caps.hasOffscreenCanvas],
    ['Web Worker', caps.hasWorkers],
    ['WebGPU', caps.hasWebGPU],
  ];
  return (
    <ul className="caps" aria-label="Browser-Fähigkeiten">
      {rows.map(([label, ok]) => (
        <li key={label}>
          <span>{label}</span>
          <strong>{ok ? 'ja' : 'nein'}</strong>
        </li>
      ))}
    </ul>
  );
}

/**
 * Minimaler Live-Kamera-Spike: Kamerabild anzeigen, nichts erkennen oder messen.
 * Kamera startet nur nach Nutzeraktion und wird beim Verlassen gestoppt.
 */
export function CameraSpike() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string>('');
  const [caps] = useState(() => detectCameraCapabilities());

  const stop = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus('idle');
  };

  const start = async () => {
    setStatus('starting');
    setMessage('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus('running');
    } catch (error) {
      stop();
      setStatus('error');
      setMessage(describeCameraError(error));
    }
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, []);

  return (
    <section className="camera" aria-labelledby="camera-heading">
      <h2 id="camera-heading">Live-Kamera (Spike)</h2>
      <video ref={videoRef} playsInline muted autoPlay className="preview" aria-label="Kamerabild" />
      <div className="controls">
        {status !== 'running' ? (
          <button type="button" onClick={start} disabled={status === 'starting' || !caps.hasGetUserMedia}>
            {status === 'starting' ? 'Kamera startet …' : 'Kamera starten'}
          </button>
        ) : (
          <button type="button" onClick={stop}>
            Kamera stoppen
          </button>
        )}
      </div>
      {message && (
        <p role="alert" className="error">
          {message}
        </p>
      )}
      <CapabilityList caps={caps} />
    </section>
  );
}
