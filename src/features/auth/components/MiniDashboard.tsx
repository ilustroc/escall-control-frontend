import { KpiCard } from './KpiCard';
import { WeeklyActivityChart } from './WeeklyActivityChart';

export function MiniDashboard() {
  return (
    <figure
      className="mini-dashboard"
      aria-label="Resumen ilustrativo de indicadores y actividad semanal en ESCALL Control"
    >
      <div className="mini-dashboard-card">
        <header className="mini-dashboard-header">
          <div>
            <h2 className="mini-dashboard-title">Resumen de operación</h2>
            <p className="mini-dashboard-subtitle">
              Indicadores de gestión de cobranzas.
            </p>
          </div>
          <span className="mini-dashboard-badge">
            <span className="mini-dashboard-badge-dot" aria-hidden="true" />
            <span>Vista previa</span>
          </span>
        </header>

        <div className="kpi-grid">
          <KpiCard
            label="Gestiones realizadas"
            value="3,450"
            trend="+12.4% vs. anterior"
            trendTone="positive"
            icon="activity"
            accent="blue"
          />
          <KpiCard
            label="Cobertura diaria"
            value="85.2"
            unit="%"
            trend="+5.2 pts hoy"
            trendTone="positive"
            icon="target"
            accent="sky"
          />
          <KpiCard
            label="Promesas activas"
            value="312"
            trend="Seguimiento diario"
            trendTone="neutral"
            icon="calendar"
            accent="violet"
          />
        </div>

        <WeeklyActivityChart />
      </div>
    </figure>
  );
}
