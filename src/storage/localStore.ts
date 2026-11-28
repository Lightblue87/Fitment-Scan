/**
 * Minimaler, versionierter Schlüssel-Wert-Speicher auf localStorage.
 * Übergangslösung bis zur IndexedDB-Persistenz (CLAUDE.md, 9.1). Jeder Zugriff ist
 * abgesichert: In privaten Fenstern oder bei gelöschten Daten liefert er `null`.
 *
 * Hinweis: Die installierte iOS-PWA und ein Safari-Tab haben getrennte Speicher.
 */
const PREFIX = 'fitmentscan.';

export function readJson<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // Speicher nicht verfügbar: nichts zu löschen
  }
}
