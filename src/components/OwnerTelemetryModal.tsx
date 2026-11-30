import React, { useEffect, useState } from 'react';
import { Activity, Eye, Lock, RefreshCw, Repeat, Users, X } from 'lucide-react';
import {
  fetchGlobalTelemetryStats,
  GlobalTelemetryStats,
  isOwnerDeviceIgnored,
  setOwnerDeviceIgnored,
} from '../utils/telemetry';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const OwnerTelemetryModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [stats, setStats] = useState<GlobalTelemetryStats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ignoreThisDevice, setIgnoreThisDevice] = useState<boolean>(() =>
    isOwnerDeviceIgnored()
  );

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchGlobalTelemetryStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossibile leggere il contatore in questo momento.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      void loadStats();
      setIgnoreThisDevice(isOwnerDeviceIgnored());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const avgOpens =
    stats && stats.uniqueVisitors > 0
      ? (stats.totalOpens / stats.uniqueVisitors).toFixed(1)
      : '0.0';

  const handleToggleIgnore = (checked: boolean) => {
    setIgnoreThisDevice(checked);
    setOwnerDeviceIgnored(checked);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-telemetry-title"
    >
      <div className="modal-card owner-modal-card">
        <div className="modal-header">
          <div className="modal-title-row">
            <span className="owner-icon-wrap">
              <Lock size={18} />
            </span>
            <div>
              <h3 id="owner-telemetry-title">Pannello Autore · Utilizzo App</h3>
              <span className="muted-small">Contatore globale anonimo (senza cookie)</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Chiudi pannello autore"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="status-banner is-error" style={{ marginBottom: '12px' }}>
              {error}
            </div>
          )}

          <div className="owner-kpi-grid">
            <div className="owner-kpi-box">
              <Users size={18} />
              <strong>{loading && !stats ? '…' : stats?.uniqueVisitors ?? 0}</strong>
              <span>Persone uniche</span>
            </div>

            <div className="owner-kpi-box">
              <Eye size={18} />
              <strong>{loading && !stats ? '…' : stats?.totalOpens ?? 0}</strong>
              <span>Aperture totali</span>
            </div>

            <div className="owner-kpi-box">
              <Repeat size={18} />
              <strong>{loading && !stats ? '…' : `${avgOpens}x`}</strong>
              <span>Aperture / persona</span>
            </div>
          </div>

          <label className="owner-ignore-toggle">
            <input
              type="checkbox"
              checked={ignoreThisDevice}
              onChange={(e) => handleToggleIgnore(e.target.checked)}
            />
            <div>
              <strong>Escludi questo mio dispositivo</strong>
              <span>
                Se attivo, le tue prossime aperture da questo telefono/PC non gonfieranno il
                contatore dei tester.
              </span>
            </div>
          </label>

          <div className="owner-footer-bar">
            <span className="muted-small">
              <Activity size={12} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
              {stats
                ? `Aggiornato alle ${new Date(stats.fetchedAt).toLocaleTimeString('it-IT')}`
                : 'Connessione al contatore...'}
            </span>

            <button
              type="button"
              className="secondary-btn compact-btn"
              onClick={() => void loadStats()}
              disabled={loading}
            >
              <RefreshCw size={14} /> {loading ? 'Carico...' : 'Aggiorna'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
