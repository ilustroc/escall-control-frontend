import { useMemo, useState } from 'react';
import { SimpleBarChart, SimpleLineChart } from '../../components/Charts';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import type { AdvisorPerformanceRecord } from '../../types/domain';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

export function AdvisorPerformancePage() {
  const { advisors } = useDemoStore();
  const [portfolioFilter, setPortfolioFilter] = useState<string>('ALL');
  const [advisorFilter, setAdvisorFilter] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [selectedAdvisor, setSelectedAdvisor] = useState<AdvisorPerformanceRecord | null>(
    advisors[0] ?? null
  );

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

  const mult = dateRange === '7d' ? 0.5 : dateRange === '90d' ? 1.4 : 1;

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Rendimiento de asesores</h1>
      </header>

      <section className="module-toolbar-card" aria-label="Filtros de rendimiento">
        <div className="toolbar-filters-row">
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
        </div>
      </section>

      <div className="charts-grid-2">
        <SimpleBarChart
          title="Gestiones por asesor"
          data={filteredAdvisors.map((a) => ({
            label: a.advisorName,
            value: Math.max(1, Math.round(a.interactionsCount * mult)),
          }))}
          ariaDescription="Gráfico de barras comparativo de gestiones realizadas por asesor."
        />
        <SimpleLineChart
          title={`Tendencia semanal — ${activeDetail?.advisorName ?? 'Equipo'}`}
          labels={['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6']}
          values={(activeDetail?.weeklyTrendDemo ?? [10, 14, 13, 18, 17, 21]).map((v) =>
            Math.round(v * mult)
          )}
          ariaDescription="Gráfico de tendencia temporal del asesor seleccionado."
        />
      </div>

      <section className="module-card" aria-labelledby="advisors-table-title">
        <div className="module-card-header">
          <h2 id="advisors-table-title" className="module-card-title">
            Comparativa de asesores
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
                    <div className="cell-subtext">{adv.advisorId}</div>
                  </td>
                  <td>{adv.portfolio}</td>
                  <td>{adv.assignedClients}</td>
                  <td>{adv.managedClients}</td>
                  <td>{adv.interactionsCount}</td>
                  <td>{adv.directContacts}</td>
                  <td>{adv.promisesCount}</td>
                  <td>{adv.paymentsCount}</td>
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
            </tbody>
          </table>
        </div>
      </section>

      {activeDetail && (
        <section className="module-card" aria-labelledby="advisor-individual-title">
          <div className="module-card-header">
            <div>
              <h2 id="advisor-individual-title" className="module-card-title">
                {activeDetail.advisorName}
              </h2>
              <p className="module-card-subtitle">
                {activeDetail.advisorId} · {activeDetail.portfolio}
              </p>
            </div>
          </div>

          <div className="detail-grid-4">
            <div className="mini-stat-box">
              <span>Asignados / Gestionados</span>
              <strong>
                {activeDetail.assignedClients} / {activeDetail.managedClients}
              </strong>
            </div>
            <div className="mini-stat-box">
              <span>Contactos directos</span>
              <strong>{activeDetail.directContacts}</strong>
            </div>
            <div className="mini-stat-box">
              <span>Promesas</span>
              <strong>{activeDetail.promisesCount}</strong>
            </div>
            <div className="mini-stat-box">
              <span>Recaudación</span>
              <strong>{formatMoneyOrEmpty(activeDetail.collectedAmountDemo, 'PEN')}</strong>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
