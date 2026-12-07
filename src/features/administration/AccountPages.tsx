import { useState } from 'react';
import { useAccessibility } from '../../components/AccessibilityContext';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { sendBrowserNotification } from '../../services/notificationsService';
import { ROLE_PERMISSIONS } from '../../types/roles';
import type { RolePermissionSet } from '../../types/roles';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';

export const PERMISSION_LABELS: Record<keyof RolePermissionSet, string> = {
  canViewAllClients: 'Consultar clientes',
  canManageUsers: 'Administrar usuarios',
  canManageParameters: 'Configurar parámetros',
  canManageTemplates: 'Administrar plantillas',
  canRunImports: 'Importar archivos',
  canViewControlCenter: 'Acceder al centro de control',
  canViewAdvisorPerformance: 'Consultar rendimiento de asesores',
  canGenerateReports: 'Generar reportes',
  canAckAlerts: 'Gestionar alertas',
  canViewIntegrations: 'Administrar integraciones',
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function MyProfilePage({ session }: { session: Session }) {
  const effectivePermissions: string[] =
    session.permissions && session.permissions.length > 0
      ? session.permissions
      : (Object.entries(ROLE_PERMISSIONS[session.role]) as [keyof RolePermissionSet, boolean][])
          .filter(([, allowed]) => allowed)
          .map(([key]) => PERMISSION_LABELS[key]);

  const initials = getInitials(session.name);

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Mi perfil</h1>
      </header>

      <section className="module-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.1rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <span className="client-avatar-lg" aria-hidden="true">
            {initials}
          </span>
          <div>
            <h2 className="module-card-title" style={{ fontSize: '1.2rem' }}>
              {session.name}
            </h2>
            <p className="cell-subtext" style={{ marginTop: 2 }}>
              {session.email}
            </p>
          </div>
          <span className="status-pill status-pill--info" style={{ marginLeft: 'auto' }}>
            {session.role}
          </span>
        </div>

        <div className="detail-grid-3">
          <div className="mini-stat-box">
            <span>Rol</span>
            <strong>{session.role}</strong>
          </div>
          <div className="mini-stat-box">
            <span>Cartera asignada</span>
            <strong>{session.portfolio ?? 'Todas las carteras'}</strong>
          </div>
          <div className="mini-stat-box">
            <span>Último acceso</span>
            <strong>
              {session.lastLogin ? formatDatePE(session.lastLogin) : 'Sesión actual'}
            </strong>
          </div>
        </div>

        <div className="detail-box-full">
          <span className="detail-label">Permisos asignados</span>
          <div className="chip-wrap" style={{ marginTop: '0.45rem' }}>
            {effectivePermissions.map((label) => (
              <span key={label} className="status-pill status-pill--success">
                {label}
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
