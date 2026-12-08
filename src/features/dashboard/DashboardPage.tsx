import { useCallback, useEffect, useState } from 'react';
import {
  MetricKpiCard,
  SimpleBarChart,
  SimpleDistributionChart,
  SimpleLineChart,
} from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { apiFetch } from '../../services/apiConfig';
import type { Session } from '../auth/demoAuth';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

interface PortfolioComparisonRow {
  id: string;
  name: string;
  fullName: string;
  asignados: number;
  clientes: number;
  cuentas: number;
  deuda: number;
  gestiones: number;
  gestionados: number;
  promesas: number;
  cobertura: number;
  estado: string;
}

interface TypificationRow {
  code: string;
  label: string;
  contactType: string;
  weight: number | null;
  count: number;
}

interface PromiseStatusRow {
  status: string;
  count: number;
  amount: number;
}

interface MonthlyPaymentRow {
  month: string;
  count: number;
  amount: number;
}

interface AdvisorRankingRow {
  advisorId: string;
  advisorName: string;
  interactionsCount: number;
  effectiveCount: number;
  contactabilityPercent: number;
}

interface AvailablePeriodOption {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

interface DashboardKpisResponse {
  selectedPeriod: string | null;
  periodNotFound?: boolean;
  availablePeriods: AvailablePeriodOption[];
  totalRegisteredClients: number;
  totalAssignedCustomers: number;
  totalAssignedAccounts: number;
  totalDebtAssigned: number;
  managedCustomers: number;
  unmanagedCustomers: number;
  totalInteractions: number;
  coveragePercent: number;
  intensity: number;
  contactabilityPercent: number;
  contactabilityFormula?: string;
  effectiveContactCount: number;
  nonEffectiveContactCount: number;
  noContactCount: number;
  pdpCount: number;
  pdpTotalAmount: number;
  pdpCompliedCount: number;
  pdpCompliedAmount: number;
  pdpComplianceRate: number;
  paymentsCount: number;
  customersWithPayment: number;
  totalPaidAmount: number;
  reconciledPaymentsCount: number;
  reconciledPaymentsAmount: number;
  portfolioComparison: PortfolioComparisonRow[];
  dailyEvolution: Array<{ date: string; count: number }>;
  monthlyEvolution: Array<{ month: string; count: number }>;
  typificationDistribution: TypificationRow[];
  promiseStatusDistribution: PromiseStatusRow[];
  monthlyPayments: MonthlyPaymentRow[];
  advisorRanking: AdvisorRankingRow[];
}

const fmtInt = (val: number) =>
  Number.isFinite(val) ? val.toLocaleString('es-PE') : '0';

const fmtPct = (val: number) =>
  Number.isFinite(val) ? `${val.toFixed(1)}%` : '0.0%';

const PROMISE_STATUS_COLORS: Record<string, string> = {
  cumplida: '#059669',
  pendiente: '#2563eb',
  vencida: '#d97706',
  incumplida: '#dc2626',
  parcial: '#0284c7',
  cancelada: '#64748b',
};

export function DashboardPage({ session }: { session: Session }) {
  const { portfolios, advisors } = useDemoStore();
  const { navigate } = useAppRouter();

  const [periodFilter, setPeriodFilter] = useState<string>('');
  const [portfolioFilter, setPortfolioFilter] = useState<string>('ALL');
  const [advisorFilter, setAdvisorFilter] = useState<string>(
    session.role === 'Asesor' && session.advisorId ? session.advisorId : 'ALL'
  );
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  const [data, setData] = useState<DashboardKpisResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadKpis = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (periodFilter) params.set('period', periodFilter);
      if (portfolioFilter !== 'ALL') params.set('portfolio_id', portfolioFilter);
      if (advisorFilter !== 'ALL' && session.role !== 'Asesor') {
        params.set('advisor_id', advisorFilter);
      }
      if (dateFrom) params.set('from', dateFrom);
      if (dateTo) params.set('to', dateTo);

      const qs = params.toString();
      const res = await apiFetch<{ data: DashboardKpisResponse }>(
        `/api/dashboard/kpis${qs ? `?${qs}` : ''}`
      );
      const payload = res.data;
      setData(payload);
      if (!periodFilter && payload.selectedPeriod) {
        setPeriodFilter(payload.selectedPeriod);
      }
    } catch (err) {
      setData(null);
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los indicadores del dashboard desde el servidor.'
      );
    } finally {
      setLoading(false);
    }
  }, [periodFilter, portfolioFilter, advisorFilter, dateFrom, dateTo, session.role]);

  useEffect(() => {
    void loadKpis();
  }, [loadKpis]);

  const handleResetFilters = () => {
    setPeriodFilter('');
    setPortfolioFilter('ALL');
    setAdvisorFilter(session.role === 'Asesor' && session.advisorId ? session.advisorId : 'ALL');
    setDateFrom('');
    setDateTo('');
  };

  const contactItems = data
    ? [
        { label: 'CONTACTO EFECTIVO', value: data.effectiveContactCount, color: '#059669' },
        { label: 'CONTACTO NO EFECTIVO', value: data.nonEffectiveContactCount, color: '#d97706' },
        { label: 'NO CONTACTO', value: data.noContactCount, color: '#64748b' },
      ]
    : [];

  const promiseStatusItems = (data?.promiseStatusDistribution ?? []).map((row) => ({
    label: row.status.toUpperCase(),
    value: row.count,
    color: PROMISE_STATUS_COLORS[row.status.toLowerCase()] ?? '#475569',
  }));

  return (
    <div className="module-page dashboard-page">
      <header className="module-page-header">
        <div>
          <h1 className="module-page-title">Dashboard</h1>
          {data?.selectedPeriod && (
            <p className="module-page-subtitle">
              Periodo activo: <strong>{data.selectedPeriod}</strong>
              {data.periodNotFound ? ' (sin asignaciones registradas para el periodo solicitado)' : ''}
            </p>
          )}
        </div>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => void loadKpis()}
            disabled={loading}
          >
            <Icon name="refresh" width={16} height={16} />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => navigate('/clientes')}
          >
            <Icon name="search" width={16} height={16} />
            <span>Consultar clientes</span>
          </button>
        </div>
      </header>

      <section className="module-toolbar-card" aria-label="Filtros del dashboard">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Periodo</span>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
            >
              {!data?.availablePeriods?.length && (
                <option value="">Último periodo activo</option>
              )}
              {(data?.availablePeriods ?? []).map((p) => (
                <option key={p.id || p.code} value={p.code}>
                  {p.name ? `${p.code} — ${p.name}` : p.code}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas las carteras</option>
              {portfolios.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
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

          <label className="filter-field">
            <span>Desde</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Hasta</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </label>

          <div className="filter-field filter-field--actions">
            <span>Acciones</span>
            <button
              type="button"
              className="btn-secondary-outline"
              onClick={handleResetFilters}
            >
              Limpiar
            </button>
          </div>
        </div>
      </section>

      {error && (
        <section className="module-card dashboard-error-card" role="alert">
          <div className="inline-feedback inline-feedback--error">
            <Icon name="alertTriangle" width={18} height={18} />
            <div className="dashboard-error-body">
              <strong>No se pudieron obtener los datos reales del dashboard</strong>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="btn-primary-action"
              onClick={() => void loadKpis()}
            >
              Reintentar
            </button>
          </div>
        </section>
      )}

      {loading && !data && !error && (
        <section
          className="module-kpi-grid"
          aria-label="Cargando indicadores del dashboard"
          aria-busy="true"
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="module-kpi-card kpi-skeleton-card">
              <div className="skeleton-line skeleton-line--sm" />
              <div className="skeleton-line skeleton-line--lg" />
              <div className="skeleton-line skeleton-line--md" />
            </div>
          ))}
        </section>
      )}

      {data && !error && (
        <>
          <section className="module-kpi-grid" aria-label="Indicadores principales de operación">
            <MetricKpiCard
              label="Clientes registrados"
              value={fmtInt(data.totalRegisteredClients)}
              sublabel="Base total de titulares en BD"
              icon={<Icon name="users" width={18} height={18} />}
              tone="blue"
            />
            <MetricKpiCard
              label="Clientes asignados"
              value={fmtInt(data.totalAssignedCustomers)}
              sublabel={`Periodo ${data.selectedPeriod ?? 'actual'}`}
              icon={<Icon name="users" width={18} height={18} />}
              tone="teal"
            />
            <MetricKpiCard
              label="Cuentas asignadas"
              value={fmtInt(data.totalAssignedAccounts)}
              sublabel="Operaciones activas en periodo"
              icon={<Icon name="fileText" width={18} height={18} />}
              tone="blue"
            />
            <MetricKpiCard
              label="Clientes gestionados"
              value={fmtInt(data.managedCustomers)}
              sublabel={`Cobertura: ${fmtPct(data.coveragePercent)}`}
              icon={<Icon name="target" width={18} height={18} />}
              tone="green"
            />
            <MetricKpiCard
              label="Gestiones realizadas"
              value={fmtInt(data.totalInteractions)}
              sublabel={`Intensidad: ${data.intensity.toFixed(2)} por asignado`}
              icon={<Icon name="activity" width={18} height={18} />}
              tone="violet"
            />
            <MetricKpiCard
              label="Contactabilidad"
              value={fmtPct(data.contactabilityPercent)}
              sublabel={`${fmtInt(data.effectiveContactCount)} contactos efectivos`}
              icon={<Icon name="phone" width={18} height={18} />}
              tone="teal"
            />
            <MetricKpiCard
              label="Promesas de pago"
              value={fmtInt(data.pdpCount)}
              sublabel={`Comprometido: ${formatMoneyOrEmpty(data.pdpTotalAmount, 'PEN')}`}
              icon={<Icon name="calendar" width={18} height={18} />}
              tone="amber"
            />
            <MetricKpiCard
              label="Recaudación real"
              value={formatMoneyOrEmpty(data.totalPaidAmount, 'PEN')}
              sublabel={`${fmtInt(data.paymentsCount)} pago(s) registrados`}
              icon={<Icon name="creditCard" width={18} height={18} />}
              tone="green"
            />
            <MetricKpiCard
              label="Deuda asignada"
              value={formatMoneyOrEmpty(data.totalDebtAssigned, 'PEN')}
              sublabel="Saldo total del periodo filtrado"
              icon={<Icon name="barChart" width={18} height={18} />}
              tone="blue"
            />
            <MetricKpiCard
              label="Sin gestionar"
              value={fmtInt(data.unmanagedCustomers)}
              sublabel="Asignados pendientes en periodo"
              icon={<Icon name="alertTriangle" width={18} height={18} />}
              tone={data.unmanagedCustomers > 0 ? 'amber' : 'teal'}
            />
          </section>

          <section className="charts-grid-3" aria-label="Gráficos operativos principales">
            <SimpleBarChart
              title="Clientes asignados por cartera"
              data={data.portfolioComparison.map((p) => ({
                label: p.name,
                value: p.clientes,
              }))}
              ariaDescription="Distribución real de clientes asignados por cartera en el periodo activo."
            />
            <SimpleDistributionChart
              title="Distribución de contactabilidad"
              items={contactItems}
              ariaDescription="Proporción real de contacto efectivo, contacto no efectivo y no contacto."
            />
            <SimpleLineChart
              title="Evolución diaria de gestiones"
              labels={data.dailyEvolution.map((d) => d.date.slice(5))}
              values={data.dailyEvolution.map((d) => d.count)}
              ariaDescription="Serie temporal real de gestiones diarias en el periodo seleccionado."
            />
          </section>

          <section className="charts-grid-3" aria-label="Analítica complementaria">
            <SimpleLineChart
              title="Evolución mensual de gestiones"
              labels={data.monthlyEvolution.map((m) => m.month)}
              values={data.monthlyEvolution.map((m) => m.count)}
              ariaDescription="Evolución mensual real de volumen de gestiones."
            />
            <SimpleBarChart
              title="Principales tipificaciones"
              data={data.typificationDistribution.slice(0, 8).map((t) => ({
                label: t.label || t.code,
                value: t.count,
                color:
                  t.contactType === 'CONTACTO EFECTIVO'
                    ? '#059669'
                    : t.contactType === 'CONTACTO NO EFECTIVO'
                    ? '#d97706'
                    : '#64748b',
              }))}
              ariaDescription="Distribución real de las principales tipificaciones registradas."
            />
            <SimpleDistributionChart
              title="Estado de promesas de pago"
              items={promiseStatusItems}
              ariaDescription="Distribución real del estado de promesas de pago."
            />
          </section>

          {data.monthlyPayments.length > 0 && (
            <section className="charts-grid-2" aria-label="Recaudación mensual">
              <SimpleBarChart
                title="Pagos registrados por mes (cantidad)"
                data={data.monthlyPayments.map((m) => ({
                  label: m.month,
                  value: m.count,
                  color: '#059669',
                }))}
                ariaDescription="Cantidad real de pagos registrados por mes."
              />
              <SimpleBarChart
                title="Recaudación mensual (S/)"
                data={data.monthlyPayments.map((m) => ({
                  label: m.month,
                  value: Math.round(m.amount),
                  color: '#0284c7',
                }))}
                ariaDescription="Monto real recaudado por mes en soles."
              />
            </section>
          )}

          <section className="module-card" aria-labelledby="portfolio-comparison-title">
            <div className="module-card-header">
              <h2 id="portfolio-comparison-title" className="module-card-title">
                Comparativa por cartera ({data.portfolioComparison.length})
              </h2>
            </div>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Cartera</th>
                    <th>Clientes asignados</th>
                    <th>Cuentas</th>
                    <th>Gestionados</th>
                    <th>Cobertura</th>
                    <th>Gestiones</th>
                    <th>Promesas</th>
                    <th>Deuda asignada</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {data.portfolioComparison.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.name}</strong>
                      </td>
                      <td>{fmtInt(row.clientes)}</td>
                      <td>{fmtInt(row.cuentas)}</td>
                      <td>{fmtInt(row.gestionados)}</td>
                      <td>
                        <span className="status-pill status-pill--info">
                          {fmtPct(row.cobertura)}
                        </span>
                      </td>
                      <td>{fmtInt(row.gestiones)}</td>
                      <td>{fmtInt(row.promesas)}</td>
                      <td>{formatMoneyOrEmpty(row.deuda, 'PEN')}</td>
                      <td>
                        <span className="status-pill status-pill--neutral">
                          {row.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {data.portfolioComparison.length === 0 && (
                    <tr>
                      <td colSpan={9} className="table-empty-cell">
                        Sin carteras con datos para los filtros seleccionados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {data.advisorRanking.length > 0 && (
            <section className="module-card" aria-labelledby="advisor-ranking-title">
              <div className="module-card-header">
                <h2 id="advisor-ranking-title" className="module-card-title">
                  Ranking de asesores identificados ({data.advisorRanking.length})
                </h2>
                <button
                  type="button"
                  className="btn-link-inline"
                  onClick={() => navigate('/rendimiento-asesores')}
                >
                  Ver rendimiento completo
                </button>
              </div>
              <div className="table-scroll-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Asesor</th>
                      <th>Gestiones</th>
                      <th>Contactos efectivos</th>
                      <th>Contactabilidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.advisorRanking.map((adv) => (
                      <tr key={adv.advisorId}>
                        <td>
                          <strong>{adv.advisorName}</strong>
                        </td>
                        <td>{fmtInt(adv.interactionsCount)}</td>
                        <td>{fmtInt(adv.effectiveCount)}</td>
                        <td>
                          <span className="status-pill status-pill--info">
                            {fmtPct(adv.contactabilityPercent)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
