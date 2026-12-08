import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { IconName } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import type { NotificationCategory } from '../../types/domain';

const CATEGORY_ICONS: Record<NotificationCategory, IconName> = {
  sync: 'history',
  import: 'upload',
  promise: 'calendar',
  alert: 'alertCircle',
  document: 'fileText',
  payment: 'creditCard',
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const {
    notifications,
    loadNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDemoStore();
  const { navigate } = useAppRouter();

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const dismiss = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    loadNotifications();
    closeBtnRef.current?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="header-dropdown-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`header-icon-trigger ${open ? 'is-open' : ''}`}
        aria-label={
          unreadNotificationsCount > 0
            ? `Notificaciones, ${unreadNotificationsCount} pendientes`
            : 'Notificaciones, sin pendientes'
        }
        aria-expanded={open}
        aria-controls="notifications-panel"
        aria-haspopup="dialog"
        onClick={() => (open ? dismiss() : setOpen(true))}
      >
        <Icon name="bell" width={20} height={20} />
        {unreadNotificationsCount > 0 && (
          <span className="notification-badge" aria-hidden="true">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {open && (
        <section
          id="notifications-panel"
          className="header-popover notifications-popover"
          role="dialog"
          aria-modal="false"
          aria-labelledby="notifications-title"
        >
          <header className="popover-header">
            <div className="popover-title-group">
              <h2 id="notifications-title">Notificaciones</h2>
              <span className="popover-count-pill">
                {unreadNotificationsCount}{' '}
                {unreadNotificationsCount === 1 ? 'pendiente' : 'pendientes'}
              </span>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="icon-button"
              aria-label="Cerrar notificaciones"
              onClick={dismiss}
            >
              <Icon name="close" width={17} height={17} />
            </button>
          </header>

          {notifications.length > 0 && (
            <div className="notifications-toolbar">
              <button
                type="button"
                className="popover-link-btn"
                disabled={unreadNotificationsCount === 0}
                onClick={markAllNotificationsRead}
              >
                <Icon name="checkCheck" width={15} height={15} />
                <span>Marcar todas como leídas</span>
              </button>

              <button
                type="button"
                className="popover-link-btn"
                onClick={() => {
                  setOpen(false);
                  navigate('/notificaciones');
                }}
              >
                <span>Ver todas</span>
              </button>
            </div>
          )}

          {notifications.length > 0 ? (
            <ul className="notifications-list">
              {notifications.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className={`notification-item ${item.read ? 'is-read' : 'is-unread'}`}
                >
                  <button
                    type="button"
                    className="notification-item-btn"
                    onClick={() => {
                      markNotificationRead(item.id);
                      setOpen(false);
                      navigate(item.relatedPath);
                    }}
                  >
                    <span className="notification-item-icon" aria-hidden="true">
                      <Icon name={CATEGORY_ICONS[item.category]} width={16} height={16} />
                    </span>
                    <span className="notification-item-content">
                      <span className="notification-item-meta">
                        <span className="notification-category">{item.categoryLabel}</span>
                      </span>
                      <strong className="notification-item-title">{item.title}</strong>
                      <span className="notification-item-desc">{item.message}</span>
                      <span className="notification-item-time">{item.timestamp}</span>
                    </span>
                    {!item.read && (
                      <span
                        className="notification-unread-dot"
                        aria-label="No leída"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="notifications-empty">
              <span className="notifications-empty-icon" aria-hidden="true">
                <Icon name="bell" width={24} height={24} />
              </span>
              <strong>No tienes notificaciones pendientes</strong>
              <p>Las alertas y eventos del sistema aparecerán aquí.</p>
            </div>
          )}

          <footer className="popover-footer popover-footer--split">
            <button
              type="button"
              className="popover-link-btn"
              onClick={() => {
                setOpen(false);
                navigate('/notificaciones');
              }}
            >
              Abrir centro de notificaciones
            </button>
            <button type="button" className="popover-close-text-btn" onClick={dismiss}>
              Cerrar
            </button>
          </footer>
        </section>
      )}
    </div>
  );
}
