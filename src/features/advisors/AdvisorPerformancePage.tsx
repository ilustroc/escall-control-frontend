import { useMemo, useState } from 'react';
import { SimpleBarChart } from '../../components/Charts';
import { useDemoStore } from '../../context/DemoStoreContext';
import type { AdvisorPerformanceRecord } from '../../types/domain';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

export function AdvisorPerformancePage() {
  const { advisors, portfolios, storeError, reloadStore } = useDemoStore();
  const [portfolioFilter, setPortfolioFilter] = useState<string>('ALL');
  const [advisorFilter, setAdvisorFilter] = useState<string>('ALL');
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

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Rendimiento de asesores</h1>
      </header>

      {storeError && (
        <div className="inline-feedback inline-feedback--error" role="alert">
          <span>{storeError}</span>
          <button type="button" className="btn-secondary-outline" onClick={reloadStore}>
            Reintentar
          </button>
        </div>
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
        </div>
      </section>

      <div className="charts-grid-2">
        <SimpleBarChart
          title="Gestiones por asesor"
          data={filteredAdvisors.slice(0, 10).map((a) => ({
            label: a.advisorName,
            value: a.interactionsCount,
          }))}
          ariaDescription="Gráfico de barras comparativo de gestiones realizadas por asesor."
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
