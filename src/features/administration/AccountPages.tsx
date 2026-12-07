import { useState } from 'react';
import { useAccessibility } from '../../components/AccessibilityContext';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { sendBrowserNotification } from '../../services/notificationsService';
import { ROLE_DESCRIPTIONS, ROLE_PERMISSIONS } from '../../types/roles';
import type { Session } from '../auth/demoAuth';

export function MyProfilePage({ session }: { session: Session }) {
  const perms = ROLE_PERMISSIONS[session.role];

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Mi perfil</h1>
      </header>

      <section className="module-card">
        <div className="detail-grid-2">
          <div>
            <span className="detail-label">Nombre</span>
            <p>
              <strong>{session.name}</strong>
            </p>
          </div>
          <div>
            <span className="detail-label">Correo electrónico</span>
            <p className="mono-cell">{session.email}</p>
          </div>
          <div>
            <span className="detail-label">Rol</span>
            <p>
              <span className="status-pill status-pill--info">{session.role}</span>
            </p>
          </div>
          <div>
            <span className="detail-label">Cartera</span>
            <p>{session.portfolio ?? 'Todas las carteras'}</p>
          </div>
        </div>

        <div className="detail-box-full">
          <span className="detail-label">Alcance del perfil</span>
          <p>{ROLE_DESCRIPTIONS[session.role]}</p>
        </div>

        <div className="detail-box-full">
          <span className="detail-label">Permisos asignados</span>
          <div className="chip-wrap">
            {Object.entries(perms).map(([key, allowed]) => (
              <span
                key={key}
                className={`status-pill ${
                  allowed ? 'status-pill--success' : 'status-pill--neutral'
                }`}
              >
                {allowed ? '✓' : '✕'} {key}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function PreferencesPage() {
  const { scale, contrast, reducedMotion, speechSupported, speakText, stopSpeaking } =
    useAccessibility();
  const { addNotification } = useDemoStore();
  const { navigate } = useAppRouter();
  const [notifFeedback, setNotifFeedback] = useState('');

  const handleTestNotification = () => {
    const title = 'ESCALL Control';
    const body = 'Comprobación de notificaciones del sistema.';
    addNotification({
      category: 'alert',
      categoryLabel: 'Sistema',
      title,
      message: body,
      relatedPath: '/notificaciones',
      isDemo: false,
    });
    const res = sendBrowserNotification(title, body);
    setNotifFeedback(
      res.sent
        ? 'Notificación enviada al navegador y registrada en el historial.'
        : `Registrada en el historial interno. ${res.reason ?? ''}`
    );
    setTimeout(() => setNotifFeedback(''), 4000);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Preferencias</h1>
      </header>

      {notifFeedback && (
        <div className="inline-feedback inline-feedback--info" role="status">
          <Icon name="info" width={16} height={16} />
          <span>{notifFeedback}</span>
        </div>
      )}

      <section className="module-card">
        <div className="detail-grid-3">
          <div className="mini-stat-box">
            <span>Tamaño de texto</span>
            <strong>{scale}%</strong>
          </div>
          <div className="mini-stat-box">
            <span>Alto contraste</span>
            <strong>{contrast ? 'Activado' : 'Estándar'}</strong>
          </div>
          <div className="mini-stat-box">
            <span>Animaciones reducidas</span>
            <strong>{reducedMotion ? 'Sí' : 'No'}</strong>
          </div>
        </div>

        <div className="notif-api-actions" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => navigate('/notificaciones')}
          >
            <Icon name="bell" width={16} height={16} />
            <span>Notificaciones</span>
          </button>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={handleTestNotification}
          >
            <Icon name="sparkles" width={16} height={16} />
            <span>Comprobar notificaciones</span>
          </button>
          {speechSupported && (
            <>
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() =>
                  speakText(
                    `Preferencias de ESCALL Control. Tamaño de texto al ${scale} por ciento.`
                  )
                }
              >
                <Icon name="volume" width={16} height={16} />
                <span>Probar voz</span>
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={stopSpeaking}
              >
                Detener voz
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
