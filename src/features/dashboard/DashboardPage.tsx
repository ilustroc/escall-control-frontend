import { useMemo, useState } from 'react';
import {
  MetricKpiCard,
  SimpleBarChart,
  SimpleDistributionChart,
  SimpleLineChart,
} from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import { useAppRouter } from '../../router/RouterContext';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { MOCK_CLIENTS } from '../clients/mocks/clients.mock';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

export interface DashboardPageProps {
  session: Session;
}

function formatSpanishDate(date: Date): string {
  const formatted = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function extractFirstName(session: Session): string {
  if (session.firstName?.trim()) return session.firstName.trim();
  const token = session.name.trim().split(/\s+/)[0];
  return token || 'Usuario';
}

export function DashboardPage({ session }: DashboardPageProps) {
  const firstName = extractFirstName(session);
  const formattedDate = useMemo(() => formatSpanishDate(new Date()), []);
  const { interactions, promises, payments, alerts, advisors } = useDemoStore();
  const { navigate } = useAppRouter();

  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [portfolioFilter, setPortfolioFilter] = useState<string>('ALL');
  const [advisorFilter, setAdvisorFilter] = useState<string>(
    session.role === 'Asesor' && session.advisorId ? session.advisorId : 'ALL'
  );

  const effectiveAdvisor =
    session.role === 'Asesor' && session.advisorId
      ? session.advisorId
      : advisorFilter;

  const filteredClients = useMemo(
    () =>
      MOCK_CLIENTS.filter((c) => {
        if (portfolioFilter !== 'ALL' && c.portfolio !== portfolioFilter) return false;
        if (effectiveAdvisor !== 'ALL' && c.assignedAdvisorId !== effectiveAdvisor) return false;
        return true;
      }),
    [portfolioFilter, effectiveAdvisor]
  );

  const filteredInteractions = useMemo(
    () =>
      interactions.filter((i) => {
        if (portfolioFilter !== 'ALL' && i.portfolio !== portfolioFilter) return false;
        if (effectiveAdvisor !== 'ALL' && i.advisorId !== effectiveAdvisor) return false;
        return true;
      }),
    [interactions, portfolioFilter, effectiveAdvisor]
  );

  const filteredPromises = useMemo(
    () =>
      promises.filter((p) => {
        if (portfolioFilter !== 'ALL' && p.portfolio !== portfolioFilter) return false;
        if (effectiveAdvisor !== 'ALL' && p.advisorId !== effectiveAdvisor) return false;
        return true;
      }),
    [promises, portfolioFilter, effectiveAdvisor]
  );

  const filteredPayments = useMemo(
    () =>
      payments.filter((p) => {
        if (portfolioFilter !== 'ALL' && p.portfolio !== portfolioFilter) return false;
        if (effectiveAdvisor !== 'ALL' && p.advisorId !== effectiveAdvisor) return false;
        return true;
      }),
    [payments, portfolioFilter, effectiveAdvisor]
  );

  const managedClientsCount = filteredClients.filter(
    (c) => c.interactions.length > 0
  ).length;
  const totalCollected = filteredPayments.reduce((acc, p) => acc + p.amount, 0);
  const activeAlertsCount = alerts.filter((a) => a.status === 'Activa').length;

  const rangeMultiplier = dateRange === '7d' ? 0.6 : dateRange === '90d' ? 1.35 : 1;

  const barData = useMemo(
    () =>
      DEMO_PORTFOLIOS.map((port) => ({
        label: port,
        value: MOCK_CLIENTS.filter(
          (c) =>
            c.portfolio === port &&
            (effectiveAdvisor === 'ALL' || c.assignedAdvisorId === effectiveAdvisor)
        ).length,
      })),
    [effectiveAdvisor]
  );

  const promiseDistribution = useMemo(() => {
    const counts = {
      Pendiente: filteredPromises.filter((p) => p.status === 'Pendiente').length,
      Cumplida: filteredPromises.filter((p) => p.status === 'Cumplida').length,
      Vencida: filteredPromises.filter((p) => p.status === 'Vencida').length,
      Incumplida: filteredPromises.filter((p) => p.status === 'Incumplida').length,
    };
    return [
      { label: 'Pendiente', value: counts.Pendiente, color: '#0035C8' },
      { label: 'Cumplida', value: counts.Cumplida, color: '#15803D' },
      { label: 'Vencida', value: counts.Vencida, color: '#B45309' },
      { label: 'Incumplida', value: counts.Incumplida, color: '#DC2626' },
    ];
  }, [filteredPromises]);

  return (
    <div className="dashboard-page">
      <section className="welcome-hero-card welcome-hero-card--compact" aria-labelledby="dashboard-greeting-title">
        <div className="welcome-hero-decor" aria-hidden="true">
          <span className="welcome-orb welcome-orb--primary" />
          <span className="welcome-orb welcome-orb--sky" />
          <span className="welcome-orb welcome-orb--soft" />
        </div>

        <div className="welcome-hero-content">
          <div className="welcome-meta-row">
            <span className="welcome-date-pill">
              <Icon name="calendar" width={14} height={14} />
              <span>{formattedDate}</span>
            </span>

            <span className="welcome-role-pill">
              <Icon name="shield" width={14} height={14} />
              <span>{session.role}</span>
            </span>
          </div>

          <div className="welcome-title-row">
            <div>
              <h1 id="dashboard-greeting-title" className="welcome-greeting-title">
                ¡Hola, <span className="welcome-greeting-name">{firstName}</span>!
              </h1>
              <p className="welcome-greeting-lead">Bienvenido a ESCALL Control.</p>
            </div>

            <button
              type="button"
              className="btn-secondary-outline"
              onClick={() => navigate('/alertas')}
            >
              <Icon name="bell" width={15} height={15} />
              <span>Alertas activas ({activeAlertsCount})</span>
            </button>
          </div>
        </div>
      </section>

      <section className="module-toolbar-card" aria-label="Filtros del dashboard">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Periodo</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as '7d' | '30d' | '90d')}
            >
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="90d">Últimos 90 días</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas las carteras</option>
              {DEMO_PORTFOLIOS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          {session.role !== 'Asesor' && (
            <label className="filter-field">
              <span>Asesor</span>
              <select
                value={advisorFilter}
                onChange={(e) => setAdvisorFilter(e.target.value)}
              >
                <option value="ALL">Todos los asesores</option>
                {advisors.map((a) => (
                  <option key={a.advisorId} value={a.advisorId}>
                    {a.advisorName}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      <section className="indicators-section" aria-label="Indicadores operativos">
        <div className="kpi-grid-4">
          <MetricKpiCard
            label="Clientes asignados"
            value={filteredClients.length}
            sublabel="En cartera filtrada"
            icon={<Icon name="users" width={18} height={18} />}
            tone="blue"
          />
          <MetricKpiCard
            label="Clientes gestionados"
            value={managedClientsCount}
            sublabel="Con gestión registrada"
            icon={<Icon name="clipboardList" width={18} height={18} />}
            tone="violet"
          />
          <MetricKpiCard
            label="Cobertura"
            value={`${Math.round((managedClientsCount / Math.max(1, filteredClients.length)) * 100)}%`}
            sublabel="Gestionados / asignados"
            icon={<Icon name="target" width={18} height={18} />}
            tone="teal"
          />
          <MetricKpiCard
            label="Intensidad"
            value={(filteredInteractions.length / Math.max(1, managedClientsCount)).toFixed(1)}
            sublabel="Gestiones por cliente"
            icon={<Icon name="activity" width={18} height={18} />}
            tone="blue"
          />
          <MetricKpiCard
            label="Contactabilidad"
            value={`${Math.round(
              (filteredInteractions.filter((i) => i.classification === 'Contacto directo').length /
                Math.max(1, filteredInteractions.length)) *
                100
            )}%`}
            sublabel="Contacto directo"
            icon={<Icon name="phone" width={18} height={18} />}
            tone="violet"
          />
          <MetricKpiCard
            label="Promesas de pago"
            value={filteredPromises.length}
            sublabel="En seguimiento"
            icon={<Icon name="calendar" width={18} height={18} />}
            tone="amber"
          />
          <MetricKpiCard
            label="Recaudación"
            value={formatMoneyOrEmpty(totalCollected, 'PEN')}
            sublabel={`${filteredPayments.length} pagos registrados`}
            icon={<Icon name="wallet" width={18} height={18} />}
            tone="green"
          />
          <MetricKpiCard
            label="Cumplimiento"
            value="Sin meta"
            sublabel="Meta mensual sin configurar"
            icon={<Icon name="trendingUp" width={18} height={18} />}
            tone="teal"
          />
        </div>
      </section>

      <section className="charts-grid-3" aria-label="Gráficos operativos">
        <SimpleBarChart
          title="Clientes por cartera"
          data={barData}
          ariaDescription="Gráfico de barras de clientes distribuidos por cartera."
        />
        <SimpleLineChart
          title="Gestiones por semana"
          labels={['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6']}
          values={[12, 16, 15, 22, 19, 25].map((v) => Math.round(v * rangeMultiplier))}
          ariaDescription="Gráfico de líneas de evolución semanal de gestiones."
        />
        <SimpleDistributionChart
          title="Estado de promesas"
          items={promiseDistribution}
          ariaDescription="Distribución porcentual de promesas pendientes, cumplidas, vencidas e incumplidas."
        />
      </section>

      <section className="module-card" aria-labelledby="recent-activity-title">
        <div className="module-card-header">
          <h2 id="recent-activity-title" className="module-card-title">
            Últimas gestiones
          </h2>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => navigate('/gestiones')}
          >
            Ver todas
          </button>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>DNI</th>
                <th>Cliente</th>
                <th>Operación</th>
                <th>Tipificación</th>
                <th>Resultado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredInteractions.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td className="mono-cell">{formatDatePE(`${item.date} ${item.time}`)}</td>
                  <td className="mono-cell">{item.clientDni}</td>
                  <td>{item.clientName}</td>
                  <td className="mono-cell">{item.operationCode}</td>
                  <td>
                    <span className="status-pill status-pill--info">{item.classification}</span>
                  </td>
                  <td>{item.result}</td>
                  <td>
                    <button
                      type="button"
                      className="table-action-link"
                      onClick={() => navigate(`/clientes/${item.clientId}`)}
                    >
                      Ver cliente
                    </button>
                  </td>
                </tr>
              ))}
              {filteredInteractions.length === 0 && (
                <tr>
                  <td colSpan={7} className="table-empty-cell">
                    No existen gestiones para los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
