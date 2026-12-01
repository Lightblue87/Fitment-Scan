import { useEffect } from 'react';
import { TabBar } from '../components/TabBar';
import { torchSignal } from '../features/inclinometer/torch';
import { AppStateProvider } from './AppState';
import { routeHref, tabOf, useRoute, type Route } from './router';
import { CalibrationScreen } from './screens/CalibrationScreen';
import { CameraScreen } from './screens/CameraScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MeasureScreen } from './screens/MeasureScreen';
import { MoreScreen } from './screens/MoreScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { WheelScreen } from './screens/WheelScreen';

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <HomeScreen />;
    case 'measure':
      return <MeasureScreen />;
    case 'wheel':
      return <WheelScreen key={route.position} position={route.position} />;
    case 'history':
      return <HistoryScreen />;
    case 'summary':
      return <SummaryScreen />;
    case 'calibration':
      return <CalibrationScreen />;
    case 'more':
      return <MoreScreen />;
    case 'camera':
      return <CameraScreen />;
  }
}

/** App-Hülle: Kopfzeile, aktuelle Seite, untere Navigation. */
export function App() {
  const route = useRoute();
  const focusMode = route.name === 'wheel';

  // Die Kamera für den Blitz nur dort offen halten, wo gemessen wird.
  useEffect(() => {
    if (route.name !== 'wheel' && route.name !== 'calibration') torchSignal.stop();
  }, [route.name]);

  return (
    <AppStateProvider>
      <header className="app-header">
        <a href={routeHref({ name: 'home' })} className="app-brand">
          <img src="/icons/icon-192.png" alt="" width={28} height={28} />
          <span>
            Fitment<span className="accent">Scan</span>
          </span>
        </a>
      </header>
      <main className={`app-main${focusMode ? ' is-focus' : ''}`}>
        <Screen route={route} />
      </main>
      {/* Fokusmodus: während der geführten Messung keine Navigationsleiste, Aktionen sitzen unten */}
      {!focusMode && <TabBar active={tabOf(route)} />}
    </AppStateProvider>
  );
}
