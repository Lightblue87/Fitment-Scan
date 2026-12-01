/**
 * Minimaler Hash-Router: funktioniert auf statischem Hosting und offline ohne Server-Konfiguration.
 * Zurück-Knopf und direkte Links (z. B. #/messen/FL) funktionieren.
 */
import { useEffect, useState } from 'react';
import { WHEEL_POSITIONS, type WheelPosition } from '../domain/measurement/types';

export type Route =
  | { name: 'home' }
  | { name: 'measure' }
  | { name: 'wheel'; position: WheelPosition }
  | { name: 'history' }
  | { name: 'summary' }
  | { name: 'calibration' }
  | { name: 'more' }
  | { name: 'camera' };

export type TabName = 'home' | 'measure' | 'history' | 'more';

/** Hash wie „#/messen/FL“ in eine Route übersetzen; Unbekanntes führt zur Startseite. */
export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [first, second] = parts;
  switch (first) {
    case undefined:
      return { name: 'home' };
    case 'messen':
      if (second === undefined) return { name: 'measure' };
      return (WHEEL_POSITIONS as readonly string[]).includes(second)
        ? { name: 'wheel', position: second as WheelPosition }
        : { name: 'measure' };
    case 'verlauf':
      return { name: 'history' };
    case 'zusammenfassung':
      return { name: 'summary' };
    case 'kalibrierung':
      return { name: 'calibration' };
    case 'mehr':
      return { name: 'more' };
    case 'kamera':
      return { name: 'camera' };
    default:
      return { name: 'home' };
  }
}

export function routeHref(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'measure':
      return '#/messen';
    case 'wheel':
      return `#/messen/${route.position}`;
    case 'history':
      return '#/verlauf';
    case 'summary':
      return '#/zusammenfassung';
    case 'calibration':
      return '#/kalibrierung';
    case 'more':
      return '#/mehr';
    case 'camera':
      return '#/kamera';
  }
}

/** Zu welchem Reiter der unteren Leiste eine Route gehört */
export function tabOf(route: Route): TabName {
  switch (route.name) {
    case 'home':
      return 'home';
    case 'measure':
    case 'wheel':
    case 'summary':
      return 'measure';
    case 'history':
      return 'history';
    case 'calibration':
    case 'more':
    case 'camera':
      return 'more';
  }
}

export function navigate(route: Route): void {
  window.location.hash = routeHref(route);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
