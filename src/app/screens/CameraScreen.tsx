import { BackLink } from '../../components/BackLink';
import { CameraSpike } from '../../features/camera/CameraSpike';
import { routeHref } from '../router';

export function CameraScreen() {
  return (
    <>
      <BackLink href={routeHref({ name: 'more' })} label="Mehr" />
      <h1 className="page-title">Kamera-Test</h1>
      <p className="hint">Entwicklungsansicht für den späteren Kamerascan. Es wird nichts erkannt oder gemessen.</p>
      <CameraSpike />
    </>
  );
}
