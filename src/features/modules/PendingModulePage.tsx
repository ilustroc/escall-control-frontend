import { Icon } from '../../components/Icon';
import { useAppRouter } from '../../router/RouterContext';
import { DEFAULT_APP_PATH } from '../../router/routes';
import type { AppRouteMeta } from '../../router/routes';
import type { Session } from '../auth/demoAuth';

export interface PendingModulePageProps {
  route: AppRouteMeta;
  session: Session;
}

export function PendingModulePage({ route, session }: PendingModulePageProps) {
  const { navigate } = useAppRouter();
  const isProfile = route.id === 'mi-perfil';

  return (
    <section className="pending-module-page" aria-labelledby="pending-module-title">
      <div className="pending-module-card">
        <div className="pending-module-top">
          <span className="pending-module-icon" aria-hidden="true">
            <Icon name={route.icon} width={26} height={26} />
          </span>

          <div className="pending-module-badges">
            {route.groupLabel && (
              <span className="pending-group-pill">{route.groupLabel}</span>
            )}
            <span className="pending-status-pill">
              <Icon name="info" width={14} height={14} />
              <span>Módulo pendiente de implementación</span>
            </span>
          </div>
        </div>

        <h1 id="pending-module-title" className="pending-module-title">
          {route.title}
        </h1>

        <p className="pending-module-description">{route.description}</p>

        {isProfile && (
          <div className="profile-readonly-box" aria-label="Resumen de la sesión actual">
            <div className="profile-readonly-row">
              <span>Nombre</span>
              <strong>{session.name}</strong>
            </div>
            <div className="profile-readonly-row">
              <span>Correo electrónico</span>
              <strong>{session.email}</strong>
            </div>
            <div className="profile-readonly-row">
              <span>Rol asignado (demo)</span>
              <strong>{session.role}</strong>
            </div>
          </div>
        )}

        {route.plannedCapabilities && route.plannedCapabilities.length > 0 && (
          <div className="pending-scope-box">
            <h2>Alcance previsto para próximas fases</h2>
            <ul>
              {route.plannedCapabilities.map((item) => (
                <li key={item}>
                  <Icon name="check" width={15} height={15} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pending-roles-box">
          <div className="pending-roles-header">
            <Icon name="shield" width={15} height={15} />
            <strong>Perfiles contemplados en la arquitectura</strong>
          </div>
          <div className="pending-roles-chips">
            {route.preparedRoles.map((role) => (
              <span key={role} className="search-scope-chip">
                {role}
              </span>
            ))}
          </div>
          <p className="pending-roles-disclaimer">
            Nota: los permisos definitivos se aplicarán cuando se integre la autenticación
            y autorización en el backend.
          </p>
        </div>

        <div className="pending-module-actions">
          <button
            type="button"
            className="btn-corporate-outline"
            onClick={() => navigate(DEFAULT_APP_PATH)}
          >
            <Icon name="layoutDashboard" width={17} height={17} />
            <span>Volver al Dashboard</span>
          </button>
        </div>
      </div>
    </section>
  );
}
