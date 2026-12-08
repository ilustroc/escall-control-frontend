import { useCallback, useEffect, useMemo, useState } from 'react';
import { MetricKpiCard, SimpleBarChart } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import type { AdvisorPerformanceRecord } from '../../types/domain';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

interface UnattributedSummary {
  totalInteractions: number;
  managedClients: number;
  effectiveContacts: number;
  contactabilityPercent: number;
}

export function AdvisorPerformancePage() {
  const { advisors: storeAdvisors, portfolios, storeError, reloadStore } = useDemoStore();
  const [advisors, setAdvisors] = useState<AdvisorPerformanceRecord[]>(storeAdvisors);
  const [unattributed, setUnattributed] = useState<UnattributedSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [portfolioFilter, setPortfolioFilter] = useState<string>('ALL');
  const [advisorFilter, setAdvisorFilter] = useState<string>('ALL');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedAdvisor, setSelectedAdvisor] = useState<AdvisorPerformanceRecord | null>(null);

  const fetchPerformance = useCallback(async () => {
    if (!isApiMode()) {
      setAdvisors(storeAdvisors);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const qs = params.toString();
      const res = await apiFetch<{
        data: Array<Record<string, unknown>>;
        unattributed?: UnattributedSummary | null;
      }>(`/api/advisors/performance${qs ? `?${qs}` : ''}`);

      const mapped: AdvisorPerformanceRecord[] = (res.data ?? []).map((a, idx) => {
        const nested = (a.advisor ?? {}) as Record<string, unknown>;
        return {
          advisorId: String(nested.id ?? a.advisorId ?? idx),
          advisorName: String(nested.name ?? a.advisorName ?? `Asesor ${idx + 1}`),
          portfolio: String(nested.portfolioName ?? a.portfolioName ?? 'Operación general'),
          assignedClients: Number(a.assignedCustomers ?? a.assignedClients ?? 0),
          managedClients: Number(a.managedCustomers ?? a.managedClients ?? 0),
          interactionsCount: Number(a.totalInteractions ?? a.interactionsCount ?? 0),
          directContacts: Number(a.cd ?? a.directContacts ?? 0),
          promisesCount: Number(a.pdpCount ?? a.promisesCount ?? 0),
          paymentsCount: Number(a.paymentsCount ?? 0),
          collectedAmountDemo: Number(a.collectedAmount ?? a.paymentAmount ?? 0),
          coveragePctDemo: Number(a.coveragePercent ?? 0),
          productivityScoreDemo: Number(a.productivityScore ?? a.contactabilityPercent ?? 0),
          weeklyTrendDemo: [],
          isDemo: false,
        };
      });
      setAdvisors(mapped);
      setUnattributed(res.unattributed ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo cargar el rendimiento de asesores.'
      );
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, storeAdvisors]);

  useEffect(() => {
    void fetchPerformance();
  }, [fetchPerformance]);

  const filteredAdvisors = useMemo(
    () =>
      advisors.filter((a) => {
        if (portfolioFilter !== 'ALL' && !a.portfolio.includes(portfolioFilter)) {
          return false;
        }
        if (advisorFilter !== 'ALL' && a.advisorId !== advisorFilter) {
          return false;
        }
        return true;
      }),
    [advisors, portfolioFilter, advisorFilter]
  );

  const activeDetail =
    selectedAdvisor && filteredAdvisors.some((a) => a.advisorId === selectedAdvisor.advisorId)
      ? selectedAdvisor
      : filteredAdvisors[0] ?? null;

  const portfolioAgg = useMemo(() => {
    const map = new Map<string, number>();
    filteredAdvisors.forEach((a) => {
      map.set(a.portfolio, (map.get(a.portfolio) ?? 0) + a.interactionsCount);
    });
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [filteredAdvisors]);

  const activeError = error || storeError;

  return (
    <div className="module-page">
      <header className="module-page-header">
        <div>
          <h1 className="module-page-title">Rendimiento de asesores</h1>
          <p className="module-page-subtitle">
            Comparativa operativa por asesor, cobertura, contactabilidad, promesas y pagos.
          </p>
        </div>
        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            disabled={loading}
            onClick={() => void fetchPerformance()}
          >
            <Icon name="refresh" width={16} height={16} />
            <span>Actualizar</span>
          </button>
        </div>
      </header>

      {activeError && (
        <div className="inline-feedback inline-feedback--error" role="alert">
          <span>{activeError}</span>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => {
              reloadStore();
              void fetchPerformance();
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {unattributed && unattributed.totalInteractions > 0 && (
        <section className="module-card" aria-label="Gestiones sin atribución de asesor">
          <div className="module-card-header">
            <div>
              <h2 className="module-card-title">Gestiones históricas sin atribución individual de asesor</h2>
              <p className="module-card-subtitle">
                El origen CRM productivo (gestiones_sp) no registra código de asesor; estas gestiones se contabilizan por separado para no confundir falta de atribución con ausencia de actividad.
              </p>
            </div>
          </div>
          <div className="kpi-grid-4">
            <MetricKpiCard
              label="Gestiones sin atribución"
              value={unattributed.totalInteractions.toLocaleString('es-PE')}
              sublabel="Registros históricos CRM"
              icon={<Icon name="activity" width={18} height={18} />}
              tone="blue"
            />
            <MetricKpiCard
              label="Titulares gestionados"
              value={unattributed.managedClients.toLocaleString('es-PE')}
              sublabel="Clientes únicos alcanzados"
              icon={<Icon name="users" width={18} height={18} />}
              tone="teal"
            />
            <MetricKpiCard
              label="Contactos efectivos"
              value={unattributed.effectiveContacts.toLocaleString('es-PE')}
              sublabel="Tipificaciones efectivas"
              icon={<Icon name="phone" width={18} height={18} />}
              tone="green"
            />
            <MetricKpiCard
              label="Contactabilidad CRM"
              value={`${unattributed.contactabilityPercent.toFixed(1)}%`}
              sublabel="Sobre gestiones sin atribuir"
              icon={<Icon name="target" width={18} height={18} />}
              tone="violet"
            />
          </div>
        </section>
      )}

      <section className="module-toolbar-card" aria-label="Filtros de rendimiento">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas las carteras</option>
              {portfolios.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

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

          <label className="filter-field">
            <span>Desde</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Hasta</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>

          {(fromDate || toDate || portfolioFilter !== 'ALL' || advisorFilter !== 'ALL') && (
            <div className="filter-field filter-field--actions">
              <span>Acciones</span>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => {
                  setPortfolioFilter('ALL');
                  setAdvisorFilter('ALL');
                  setFromDate('');
                  setToDate('');
                }}
              >
                Limpiar
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="charts-grid-3">
        <SimpleBarChart
          title="Gestiones por asesor"
          data={filteredAdvisors.slice(0, 10).map((a) => ({
            label: a.advisorName,
            value: a.interactionsCount,
          }))}
          ariaDescription="Gráfico de barras comparativo de gestiones realizadas por asesor."
        />
        <SimpleBarChart
          title="Comparativo por cartera"
          data={portfolioAgg}
          ariaDescription="Gestiones acumuladas por cartera según asesores filtrados."
        />
        <SimpleBarChart
          title={`Indicadores — ${activeDetail?.advisorName ?? 'Sin selección'}`}
          data={
            activeDetail
              ? [
                  { label: 'Gestionados', value: activeDetail.managedClients, color: '#2563eb' },
                  { label: 'Contactos efectivos', value: activeDetail.directContacts, color: '#0ea5e9' },
                  { label: 'Promesas', value: activeDetail.promisesCount, color: '#7c3aed' },
                  { label: 'Pagos', value: activeDetail.paymentsCount, color: '#059669' },
                ]
              : []
          }
          ariaDescription="Gráfico de barras de indicadores reales del asesor seleccionado."
        />
      </div>

      <section className="module-card" aria-labelledby="advisors-table-title">
        <div className="module-card-header">
          <h2 id="advisors-table-title" className="module-card-title">
            Comparativa de asesores ({filteredAdvisors.length})
          </h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Asesor</th>
                <th>Cartera</th>
                <th>Asignados</th>
                <th>Gestionados</th>
                <th>Gestiones</th>
                <th>Contactos</th>
                <th>Promesas</th>
                <th>Pagos</th>
                <th>Recaudación</th>
                <th>Cobertura</th>
                <th>Productividad</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdvisors.map((adv) => (
                <tr
                  key={adv.advisorId}
                  className={
                    activeDetail?.advisorId === adv.advisorId ? 'row-selected' : undefined
                  }
                >
                  <td>
                    <strong>{adv.advisorName}</strong>
                  </td>
                  <td>{adv.portfolio}</td>
                  <td>{adv.assignedClients}</td>
                  <td>{adv.managedClients}</td>
                  <td>{adv.interactionsCount}</td>
                  <td>{adv.directContacts}</td>
                  <td>{adv.promisesCount}</td>
                  <td>{adv.paymentsCount}</td>
                  <td>{formatMoneyOrEmpty(adv.collectedAmountDemo, 'PEN')}</td>
                  <td>
                    <span className="status-pill status-pill--info">
                      {adv.coveragePctDemo}%
                    </span>
                  </td>
                  <td>
                    <span className="status-pill status-pill--success">
                      {adv.productivityScoreDemo} pts
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-action-link"
                      onClick={() => setSelectedAdvisor(adv)}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAdvisors.length === 0 && (
                <tr>
                  <td colSpan={12} className="table-empty-cell">
                    No existen asesores con actividad registrada para los filtros seleccionados.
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
