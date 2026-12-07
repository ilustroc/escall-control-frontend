import { useMemo, useState } from 'react';
import { MetricKpiCard } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import { useAppRouter } from '../../router/RouterContext';
import type { GlobalPromiseRecord, PromiseStatus } from '../../types/domain';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

const PROMISE_BADGE: Record<PromiseStatus, string> = {
  Pendiente: 'status-pill--info',
  Cumplida: 'status-pill--success',
  Vencida: 'status-pill--warning',
  Incumplida: 'status-pill--error',
};

export function PromisesPage({ session }: { session: Session }) {
  const { promises, advisors } = useDemoStore();
  const { navigate } = useAppRouter();

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [advisorFilter, setAdvisorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<GlobalPromiseRecord | null>(null);

  const scopedPromises = useMemo(() => {
    if (session.role === 'Asesor' && session.advisorId) {
      return promises.filter((p) => p.advisorId === session.advisorId);
    }
    return promises;
  }, [promises, session.role, session.advisorId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedPromises.filter((p) => {
      if (dateFilter && p.committedDate !== dateFilter) return false;
      if (portfolioFilter !== 'ALL' && p.portfolio !== portfolioFilter) return false;
      if (advisorFilter !== 'ALL' && p.advisorId !== advisorFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.clientName} ${p.clientDni} ${p.operationCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedPromises, query, dateFilter, portfolioFilter, advisorFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      Pendiente: scopedPromises.filter((p) => p.status === 'Pendiente').length,
      Cumplida: scopedPromises.filter((p) => p.status === 'Cumplida').length,
      Vencida: scopedPromises.filter((p) => p.status === 'Vencida').length,
      Incumplida: scopedPromises.filter((p) => p.status === 'Incumplida').length,
    }),
    [scopedPromises]
  );

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Promesas de pago</h1>
      </header>

      <div className="kpi-grid-4">
        <MetricKpiCard
          label="Pendientes"
          value={counts.Pendiente}
          sublabel="Vigentes"
          icon={<Icon name="calendar" width={18} height={18} />}
          tone="blue"
        />
        <MetricKpiCard
          label="Cumplidas"
          value={counts.Cumplida}
          sublabel="Con abono"
          icon={<Icon name="checkCircle" width={18} height={18} />}
          tone="green"
        />
        <MetricKpiCard
          label="Vencidas"
          value={counts.Vencida}
          sublabel="Sin abono"
          icon={<Icon name="alertTriangle" width={18} height={18} />}
          tone="amber"
        />
        <MetricKpiCard
          label="Incumplidas"
          value={counts.Incumplida}
          sublabel="Fuera de plazo"
          icon={<Icon name="xCircle" width={18} height={18} />}
          tone="red"
        />
      </div>

      <section className="module-toolbar-card" aria-label="Filtros de promesas">
        <div className="toolbar-filters-row">
          <label className="filter-field filter-field--grow">
            <span>Buscar</span>
            <input
              type="search"
              placeholder="DNI, cliente u operación"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Fecha comprometida</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas</option>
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
                <option value="ALL">Todos</option>
                {advisors.map((a) => (
                  <option key={a.advisorId} value={a.advisorId}>
                    {a.advisorName}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="filter-field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Cumplida">Cumplida</option>
              <option value="Vencida">Vencida</option>
              <option value="Incumplida">Incumplida</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card" aria-labelledby="promises-table-title">
        <div className="module-card-header">
          <h2 id="promises-table-title" className="module-card-title">
            Compromisos ({filtered.length})
          </h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>DNI</th>
                <th>Operación</th>
                <th>Registro</th>
                <th>Comprometida</th>
                <th>Monto</th>
                <th>Asesor</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.clientName}</strong>
                    <div className="cell-subtext">{item.portfolio}</div>
                  </td>
                  <td className="mono-cell">{item.clientDni}</td>
                  <td className="mono-cell">{item.operationCode}</td>
                  <td className="mono-cell">{formatDatePE(item.registeredDate)}</td>
                  <td className="mono-cell">{formatDatePE(item.committedDate)}</td>
                  <td>
                    <strong>{formatMoneyOrEmpty(item.amount, item.currency)}</strong>
                  </td>
                  <td>{item.advisorName}</td>
                  <td>
                    <span className={`status-pill ${PROMISE_BADGE[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => setSelected(item)}
                      >
                        Detalle
                      </button>
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => navigate(`/clientes/${item.clientId}`)}
                      >
                        Cliente
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="table-empty-cell">
                    No se encontraron promesas de pago.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="promise-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="promise-detail-title">Detalle de promesa</h2>
                <p className="cell-subtext">{selected.id}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle de promesa"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-grid-2">
              <div>
                <span className="detail-label">Cliente</span>
                <p>
                  <strong>{selected.clientName}</strong> · DNI {selected.clientDni}
                </p>
              </div>
              <div>
                <span className="detail-label">Estado</span>
                <p>
                  <span className={`status-pill ${PROMISE_BADGE[selected.status]}`}>
                    {selected.status}
                  </span>
                </p>
              </div>
              <div>
                <span className="detail-label">Operación</span>
                <p className="mono-cell">{selected.operationCode}</p>
              </div>
              <div>
                <span className="detail-label">Monto comprometido</span>
                <p>
                  <strong>{formatMoneyOrEmpty(selected.amount, selected.currency)}</strong>
                </p>
              </div>
              <div>
                <span className="detail-label">Fecha de registro</span>
                <p className="mono-cell">{formatDatePE(selected.registeredDate)}</p>
              </div>
              <div>
                <span className="detail-label">Fecha comprometida</span>
                <p className="mono-cell">{formatDatePE(selected.committedDate)}</p>
              </div>
            </div>

            <div className="detail-box-full">
              <span className="detail-label">Observación</span>
              <p>{selected.observation ?? 'Sin información'}</p>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => {
                  const id = selected.clientId;
                  setSelected(null);
                  navigate(`/clientes/${id}`);
                }}
              >
                Ver cliente
              </button>
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setSelected(null)}
              >
                Cerrar
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
