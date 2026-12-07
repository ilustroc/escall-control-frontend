import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
} from '../../services/notificationsService';
import type { BrowserNotificationPermissionState } from '../../services/notificationsService';

const PERM_LABEL: Record<BrowserNotificationPermissionState, { label: string; cls: string }> = {
  granted: { label: 'Activas en navegador', cls: 'status-pill--success' },
  denied: { label: 'Bloqueadas en navegador', cls: 'status-pill--error' },
  default: { label: 'Pendiente de autorización', cls: 'status-pill--warning' },
  unsupported: { label: 'No compatible', cls: 'status-pill--neutral' },
};

export function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    notificationPrefs,
    markNotificationRead,
    markAllNotificationsRead,
    updateNotificationPrefs,
  } = useDemoStore();
  const { navigate } = useAppRouter();

  const [permission, setPermission] = useState<BrowserNotificationPermissionState>(
    getBrowserNotificationPermission
  );
  const [filterRead, setFilterRead] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(
    null
  );

  const filtered = useMemo(
    () =>
      notifications.filter((n) => {
        if (filterRead === 'UNREAD' && n.read) return false;
        if (filterRead === 'READ' && !n.read) return false;
        if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
        return true;
      }),
    [notifications, filterRead, categoryFilter]
  );

  const handleRequestPermission = async () => {
    const next = await requestBrowserNotificationPermission();
    setPermission(next);
    if (next === 'granted') {
      updateNotificationPrefs({ browserEnabled: true });
      setFeedback({
        type: 'success',
        text: 'Notificaciones del navegador activadas.',
      });
    } else if (next === 'denied') {
      updateNotificationPrefs({ browserEnabled: false });
      setFeedback({
        type: 'error',
        text: 'Permiso bloqueado en el navegador. Los avisos internos continúan activos.',
      });
    } else if (next === 'unsupported') {
      setFeedback({
        type: 'info',
        text: 'Este navegador no soporta notificaciones nativas.',
      });
    }
  };

  const permMeta = PERM_LABEL[permission];

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Notificaciones</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-primary-action"
            disabled={permission === 'unsupported' || permission === 'granted'}
            onClick={handleRequestPermission}
          >
            <Icon name="bell" width={16} height={16} />
            <span>
              {permission === 'granted'
                ? 'Notificaciones activas'
                : 'Activar notificaciones del navegador'}
            </span>
          </button>

          <button
            type="button"
            className="btn-secondary-outline"
            disabled={unreadNotificationsCount === 0}
            onClick={markAllNotificationsRead}
          >
            <Icon name="checkCheck" width={16} height={16} />
            <span>Marcar todas como leídas</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div
          className={`inline-feedback inline-feedback--${feedback.type}`}
          role="status"
        >
          <Icon name="info" width={16} height={16} />
          <span>{feedback.text}</span>
        </div>
      )}

      <section className="module-card" aria-labelledby="notif-history-title">
        <div className="module-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <h2 id="notif-history-title" className="module-card-title">
              Historial ({filtered.length})
            </h2>
            <span className={`status-pill ${permMeta.cls}`}>{permMeta.label}</span>
          </div>

          <div className="inline-filters">
            <label className="filter-field">
              <span>Estado</span>
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value as 'ALL' | 'UNREAD' | 'READ')}
              >
                <option value="ALL">Todas</option>
                <option value="UNREAD">Pendientes ({unreadNotificationsCount})</option>
                <option value="READ">Leídas</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Categoría</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">Todas</option>
                <option value="sync">Sincronización</option>
                <option value="promise">Promesas</option>
                <option value="import">Importaciones</option>
                <option value="document">Documentos</option>
                <option value="alert">Alertas</option>
              </select>
            </label>
          </div>
        </div>

        <div className="notif-history-list">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`notif-history-row ${item.read ? 'is-read' : 'is-unread'}`}
            >
              <div className="notif-history-main">
                <div className="notif-history-meta">
                  <span className="status-pill status-pill--info">
                    {item.categoryLabel}
                  </span>
                  <span className="cell-subtext">{item.timestamp}</span>
                  {!item.read && <span className="status-pill status-pill--warning">Pendiente</span>}
                </div>
                <strong>{item.title}</strong>
                <p>{item.message}</p>
              </div>

              <div className="table-actions-inline">
                {!item.read && (
                  <button
                    type="button"
                    className="table-action-link"
                    onClick={() => markNotificationRead(item.id)}
                  >
                    Marcar leída
                  </button>
                )}
                <button
                  type="button"
                  className="table-action-link"
                  onClick={() => {
                    markNotificationRead(item.id);
                    navigate(item.relatedPath);
                  }}
                >
                  Abrir
                </button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="table-empty-cell">No hay notificaciones.</p>
          )}
        </div>
      </section>

      <section className="module-card" aria-labelledby="notif-prefs-title">
        <div className="module-card-header">
          <h2 id="notif-prefs-title" className="module-card-title">
            Preferencias de avisos
          </h2>
        </div>

        <div className="prefs-grid">
          <label className="access-toggle-row">
            <span className="access-toggle-text">
              <strong>Alertas críticas y sincronización</strong>
            </span>
            <input
              type="checkbox"
              checked={notificationPrefs.alertsCritical}
              onChange={(e) =>
                updateNotificationPrefs({ alertsCritical: e.target.checked })
              }
            />
          </label>
          <label className="access-toggle-row">
            <span className="access-toggle-text">
              <strong>Promesas próximas a vencer y vencidas</strong>
            </span>
            <input
              type="checkbox"
              checked={notificationPrefs.promisesDue}
              onChange={(e) =>
                updateNotificationPrefs({ promisesDue: e.target.checked })
              }
            />
          </label>
          <label className="access-toggle-row">
            <span className="access-toggle-text">
              <strong>Resultados de importación</strong>
            </span>
            <input
              type="checkbox"
              checked={notificationPrefs.importsFinished}
              onChange={(e) =>
                updateNotificationPrefs({ importsFinished: e.target.checked })
              }
            />
          </label>
          <label className="access-toggle-row">
            <span className="access-toggle-text">
              <strong>Documentos generados</strong>
            </span>
            <input
              type="checkbox"
              checked={notificationPrefs.documentsReady}
              onChange={(e) =>
                updateNotificationPrefs({ documentsReady: e.target.checked })
              }
            />
          </label>
        </div>
      </section>
    </div>
  );
}
