import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * Feste Aktionsleiste am unteren Bildschirmrand (Fokusmodus der Messung).
 * Die Hauptaktion ist das unterste Element und bleibt dadurch immer an derselben Stelle;
 * Zusatzinhalte wachsen nach oben. Die Höhe wird als CSS-Variable veröffentlicht,
 * damit der Seiteninhalt nicht darunter verschwindet.
 */
export function ActionDock({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty('--dock-height', `${el.offsetHeight}px`);
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty('--dock-height');
    };
  }, []);

  return (
    <div ref={ref} className="action-dock">
      {children}
    </div>
  );
}
