/**
 * Browser-Fähigkeitsprüfung per Capability Detection (CLAUDE.md, 9.1 und 14).
 * Liefert nur Fakten über den Browser, keine Aussage über Messgenauigkeit.
 */
export interface CameraCapabilities {
  secureContext: boolean;
  hasMediaDevices: boolean;
  hasGetUserMedia: boolean;
  hasOffscreenCanvas: boolean;
  hasWebGPU: boolean;
  hasWorkers: boolean;
}

export function detectCameraCapabilities(): CameraCapabilities {
  const nav: Partial<Navigator> | undefined =
    typeof navigator === 'undefined' ? undefined : navigator;
  return {
    secureContext: typeof window !== 'undefined' && window.isSecureContext === true,
    hasMediaDevices: nav?.mediaDevices !== undefined,
    hasGetUserMedia: typeof nav?.mediaDevices?.getUserMedia === 'function',
    hasOffscreenCanvas: typeof OffscreenCanvas !== 'undefined',
    hasWebGPU: typeof navigator !== 'undefined' && 'gpu' in navigator,
    hasWorkers: typeof Worker !== 'undefined',
  };
}
