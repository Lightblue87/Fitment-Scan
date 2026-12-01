import { useState } from 'react';
import { BackLink } from '../../components/BackLink';
import { CalibrationWizard } from '../../features/inclinometer/CalibrationWizard';
import { TorchToggle } from '../../features/inclinometer/TorchToggle';
import { useAppState } from '../AppState';
import { routeHref } from '../router';
import { formatDate, formatDeg } from '../summary';

export function CalibrationScreen() {
  const { motion, calibration, saveCalibration, clearCalibration } = useAppState();
  const [open, setOpen] = useState(false);

  return (
    <>
      <BackLink href={routeHref({ name: 'more' })} label="Mehr" />
      <h1 className="page-title">Kalibrierung</h1>

      <section className="card">
        <h2>Status</h2>
        {calibration ? (
          <ul className="facts">
            <li>
              <span>Kalibriert am</span>
              <strong>{formatDate(calibration.createdAt)}</strong>
            </li>
            <li>
              <span>Versatz Seitenkante</span>
              <strong>{formatDeg(calibration.edgeOffsetDeg)}</strong>
            </li>
            <li>
              <span>Versatz Bildschirm unten</span>
              <strong>{formatDeg(calibration.flatDownOffsetDeg)}</strong>
            </li>
            <li>
              <span>Größte Streuung</span>
              <strong>{formatDeg(calibration.maxSampleStdDeg)}</strong>
            </li>
          </ul>
        ) : (
          <p>Dieses Gerät ist noch nicht kalibriert.</p>
        )}
        {calibration && calibration.gravitySign === undefined && (
          <p className="error">Veraltete Kalibrierung: bitte neu kalibrieren, um die Lageprüfung zu aktivieren.</p>
        )}
        <button type="button" className="primary-action" onClick={() => setOpen(true)}>
          {calibration ? 'Neu kalibrieren' : 'Kalibrierung starten'}
        </button>
      </section>

      <section className="card">
        <h2>Das brauchst du</h2>
        <ul className="plain-list">
          <li>Eine feste, senkrechte Kante, z. B. Türrahmen oder Schrankseite</li>
          <li>Einen Tisch und zwei Klebestreifen zum Markieren</li>
          <li>Das iPhone ohne Hülle, etwa 2 Minuten Zeit</li>
        </ul>
        <p className="hint">
          Einmal pro Gerät. Safari-Tab und Home-Bildschirm-App speichern getrennt und müssen jeweils kalibriert werden.
        </p>
        <TorchToggle />
      </section>

      {calibration && (
        <button
          type="button"
          className="link-button danger"
          onClick={() => {
            if (window.confirm('Kalibrierung löschen?')) clearCalibration();
          }}
        >
          Kalibrierung löschen
        </button>
      )}

      {open && (
        <CalibrationWizard
          motion={motion}
          onClose={() => setOpen(false)}
          onSave={(c) => {
            saveCalibration(c);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
