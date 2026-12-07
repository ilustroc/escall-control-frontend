import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import { useAppRouter } from '../../router/RouterContext';
import type { GlobalInteractionRecord } from '../../types/domain';
import { downloadCsvFile } from '../../utils/fileParsers';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';

export function InteractionsPage({ session }: { session: Session }) {
  const { interactions, advisors } = useDemoStore();
  const { navigate } = useAppRouter();

  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [advisorFilter, setAdvisorFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<GlobalInteractionRecord | null>(null);
  const [exportNotice, setExportNotice] = useState('');

  const pageSize = 8;

  const scopedInteractions = useMemo(() => {
    if (session.role === 'Asesor' && session.advisorId) {
      return interactions.filter((i) => i.advisorId === session.advisorId);
    }
    return interactions;
  }, [interactions, session.role, session.advisorId]);

  const classifications = useMemo(
    () => Array.from(new Set(scopedInteractions.map((i) => i.classification))),
    [scopedInteractions]
  );
  const results = useMemo(
    () => Array.from(new Set(scopedInteractions.map((i) => i.result))),
    [scopedInteractions]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scopedInteractions.filter((item) => {
      if (dateFilter && item.date !== dateFilter) return false;
      if (portfolioFilter !== 'ALL' && item.portfolio !== portfolioFilter) return false;
      if (advisorFilter !== 'ALL' && item.advisorId !== advisorFilter) return false;
      if (classFilter !== 'ALL' && item.classification !== classFilter) return false;
      if (resultFilter !== 'ALL' && item.result !== resultFilter) return false;
      if (q) {
        const hay =
          `${item.clientDni} ${item.clientName} ${item.operationCode} ${item.phone} ${item.observation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const cmp = `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
      return sortAsc ? cmp : -cmp;
    });
  }, [
    scopedInteractions,
    query,
    dateFilter,
    portfolioFilter,
    advisorFilter,
    classFilter,
    resultFilter,
    sortAsc,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExportCsv = () => {
    downloadCsvFile(
      `escall_gestiones_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Fecha',
        'Hora',
        'DNI',
        'Cliente',
        'Cartera',
        'Operacion',
        'Telefono',
        'Asesor',
        'Tipificacion',
        'Resultado',
        'Observacion',
      ],
      filtered.map((r) => [
        formatDatePE(r.date),
        r.time,
        r.clientDni,
        r.clientName,
        r.portfolio,
        r.operationCode,
        r.phone,
        r.advisorName,
        r.classification,
        r.result,
        r.observation,
      ])
    );
    setExportNotice(`CSV descargado (${filtered.length} registros).`);
    setTimeout(() => setExportNotice(''), 3500);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Gestiones</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
          >
            <Icon name="download" width={16} height={16} />
            <span>Exportar CSV ({filtered.length})</span>
          </button>
        </div>
      </header>

      {exportNotice && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{exportNotice}</span>
        </div>
      )}

      <section className="module-toolbar-card" aria-label="Filtros de gestiones">
        <div className="toolbar-filters-row">
          <label className="filter-field filter-field--grow">
            <span>Buscar</span>
            <input
              type="search"
              placeholder="DNI, cliente, operación o teléfono"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </label>

          <label className="filter-field">
            <span>Fecha</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
            />
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => {
                setPortfolioFilter(e.target.value);
                setPage(1);
              }}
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
                onChange={(e) => {
                  setAdvisorFilter(e.target.value);
                  setPage(1);
                }}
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
            <span>Tipificación</span>
            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Todas</option>
              {classifications.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Resultado</span>
            <select
              value={resultFilter}
              onChange={(e) => {
                setResultFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Todos</option>
              {results.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="module-card" aria-labelledby="interactions-table-title">
        <div className="module-card-header">
          <h2 id="interactions-table-title" className="module-card-title">
            Historial ({filtered.length})
          </h2>

          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => setSortAsc((prev) => !prev)}
          >
            <Icon name="arrowUpDown" width={14} height={14} />
            <span>{sortAsc ? 'Más antiguo primero' : 'Más reciente primero'}</span>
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
                <th>Teléfono</th>
                <th>Asesor</th>
                <th>Tipificación</th>
                <th>Resultado</th>
                <th>Observación</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((row) => (
                <tr
                  key={row.id}
                  className="row-clickable"
                  onClick={() => setSelected(row)}
                >
                  <td className="mono-cell">{formatDatePE(`${row.date} ${row.time}`)}</td>
                  <td className="mono-cell">{row.clientDni}</td>
                  <td>
                    <strong>{row.clientName}</strong>
                  </td>
                  <td className="mono-cell">{row.operationCode}</td>
                  <td className="mono-cell">{row.phone}</td>
                  <td>{row.advisorName}</td>
                  <td>
                    <span className="status-pill status-pill--info">
                      {row.classification}
                    </span>
                  </td>
                  <td>{row.result}</td>
                  <td className="cell-truncate">{row.observation}</td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={9} className="table-empty-cell">
                    No se encontraron gestiones.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination-bar">
            <span>
              Página {page} de {totalPages}
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn-ghost-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </section>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interaction-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="interaction-detail-title">Detalle de gestión</h2>
                <p className="cell-subtext">{selected.id} · Solo lectura</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle de gestión"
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
                <span className="detail-label">Fecha y hora</span>
                <p className="mono-cell">{formatDatePE(`${selected.date} ${selected.time}`)}</p>
              </div>
              <div>
                <span className="detail-label">Operación / Cartera</span>
                <p>
                  {selected.operationCode} · {selected.portfolio}
                </p>
              </div>
              <div>
                <span className="detail-label">Teléfono</span>
                <p className="mono-cell">{selected.phone}</p>
              </div>
              <div>
                <span className="detail-label">Asesor</span>
                <p>{selected.advisorName}</p>
              </div>
              <div>
                <span className="detail-label">Tipificación / Resultado</span>
                <p>
                  {selected.classification} — {selected.result}
                </p>
              </div>
            </div>

            <div className="detail-box-full">
              <span className="detail-label">Observación</span>
              <p>{selected.observation}</p>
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
