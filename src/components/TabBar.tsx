import { routeHref, type TabName } from '../app/router';
import { HistoryIcon, HomeIcon, MeasureIcon, MoreIcon } from './Icons';

const TABS: Array<{ name: TabName; label: string; href: string; Icon: () => JSX.Element }> = [
  { name: 'home', label: 'Start', href: routeHref({ name: 'home' }), Icon: HomeIcon },
  { name: 'measure', label: 'Messen', href: routeHref({ name: 'measure' }), Icon: MeasureIcon },
  { name: 'history', label: 'Verlauf', href: routeHref({ name: 'history' }), Icon: HistoryIcon },
  { name: 'more', label: 'Mehr', href: routeHref({ name: 'more' }), Icon: MoreIcon },
];

/** Untere Navigationsleiste; aktiver Reiter per aria-current, nicht nur per Farbe. */
export function TabBar({ active }: { active: TabName }) {
  return (
    <nav className="tabbar" aria-label="Hauptnavigation">
      {TABS.map(({ name, label, href, Icon }) => (
        <a key={name} href={href} className="tabbar-item" aria-current={active === name ? 'page' : undefined}>
          <Icon />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
