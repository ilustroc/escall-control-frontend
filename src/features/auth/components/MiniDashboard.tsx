import { Icon } from '../../../components/Icon';

export function MiniDashboard() {
  return (
    <figure
      className="mini-dashboard"
      aria-label="Capacidades de la plataforma operativa ESCALL Control"
    >
      <div className="mini-dashboard-card">
        <header className="mini-dashboard-header">
          <div>
            <h2 className="mini-dashboard-title">Plataforma operativa de cobranzas</h2>
            <p className="mini-dashboard-subtitle">
              Acceso corporativo centralizado bajo control de roles y trazabilidad.
            </p>
          </div>
          <span className="mini-dashboard-badge">
            <span className="mini-dashboard-badge-dot" aria-hidden="true" />
            <span>Acceso seguro</span>
          </span>
        </header>

        <div className="kpi-grid" role="list">
          <div className="kpi-card kpi-card--blue" role="listitem">
            <div className="kpi-card-top">
              <span className="kpi-label">Control de carteras</span>
              <span className="kpi-icon-wrap" aria-hidden="true">
                <Icon name="activity" width={16} height={16} />
              </span>
            </div>
            <p className="kpi-trend kpi-trend--neutral" style={{ marginTop: 6 }}>
              Seguimiento por periodo, asignación y cobertura en tiempo real.
            </p>
          </div>

          <div className="kpi-card kpi-card--sky" role="listitem">
            <div className="kpi-card-top">
              <span className="kpi-label">Gestión y pagos</span>
              <span className="kpi-icon-wrap" aria-hidden="true">
                <Icon name="target" width={16} height={16} />
              </span>
            </div>
            <p className="kpi-trend kpi-trend--neutral" style={{ marginTop: 6 }}>
              Trazabilidad de gestiones, tipificaciones, promesas y recaudación.
            </p>
          </div>

          <div className="kpi-card kpi-card--violet" role="listitem">
            <div className="kpi-card-top">
              <span className="kpi-label">Seguridad y auditoría</span>
              <span className="kpi-icon-wrap" aria-hidden="true">
                <Icon name="shield" width={16} height={16} />
              </span>
            </div>
            <p className="kpi-trend kpi-trend--neutral" style={{ marginTop: 6 }}>
              Autenticación corporativa con aislamiento de permisos por rol.
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
}
