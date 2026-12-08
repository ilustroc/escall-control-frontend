import { useCallback, useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { isApiMode } from '../../services/apiConfig';
import { interactionsService } from '../../services/interactionsService';
import type {
  InteractionApiItem,
  InteractionListFilters,
  OfficialTypificationGroup,
} from '../../services/interactionsService';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { NewInteractionModal } from './NewInteractionModal';

const COLOR_BADGE: Record<'green' | 'orange' | 'red', string> = {
  green: 'status-pill--success',
  orange: 'status-pill--warning',
  red: 'status-pill--error',
};

export function InteractionsPage({ session }: { session: Session }) {
  const { interactions: demoInteractions } = useDemoStore();
  const { navigate } = useAppRouter();

  const [items, setItems] = useState<InteractionApiItem[]>([]);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [portfolios, setPortfolios] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [typGroups, setTypGroups] = useState<OfficialTypificationGroup[]>([]);

  // Filtros server-side
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [contactTypeFilter, setContactTypeFilter] = useState('ALL');
  const [typificationFilter, setTypificationFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [perPage, setPerPage] = useState<15 | 25 | 50 | 100>(25);
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<InteractionApiItem | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeAdvancedCount = [
    fromDate,
    toDate,
    typificationFilter !== 'ALL' ? typificationFilter : '',
    sourceFilter !== 'ALL' ? sourceFilter : '',
  ].filter(Boolean).length;

  const hasAnyFilter = Boolean(
    search.trim() ||
      portfolioFilter !== 'ALL' ||
      contactTypeFilter !== 'ALL' ||
      activeAdvancedCount > 0
  );

  useEffect(() => {
    if (!isApiMode()) return;
    void Promise.all([
      interactionsService.fetchPortfolios().then(setPortfolios).catch(() => []),
      interactionsService.fetchOfficialTypifications().then(setTypGroups).catch(() => []),
    ]);
  }, []);

  const buildFilters = useCallback((): InteractionListFilters => ({
    page,
    per_page: perPage,
    search: search.trim() || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
    portfolio_id: portfolioFilter !== 'ALL' ? portfolioFilter : undefined,
    contact_type: contactTypeFilter !== 'ALL' ? contactTypeFilter : undefined,
    typification_code: typificationFilter !== 'ALL' ? typificationFilter : undefined,
    source_system: sourceFilter !== 'ALL' ? sourceFilter : undefined,
  }), [page, perPage, search, fromDate, toDate, portfolioFilter, contactTypeFilter, typificationFilter, sourceFilter]);

  const loadInteractions = useCallback(async () => {
    if (!isApiMode()) {
      const mapped: InteractionApiItem[] = demoInteractions.map((d) => ({
        id: d.id,
        clientId: d.clientId,
        documentNumber: d.clientDni,
        clientName: d.clientName,
        portfolioId: null,
        portfolioName: d.portfolio,
        portfolioCodeRaw: null,
        clientAccountId: null,
        accountNumber: d.operationCode,
        phone: d.phone,
        advisorId: d.advisorId,
        advisorName: d.advisorName,
        createdByUserId: null,
        createdByUserName: null,
        managedAt: `${d.date}T${d.time}:00`,
        date: d.date,
        time: d.time,
        channel: 'call',
        contactResultId: null,
        typificationCode: null,
        typificationDescription: d.result,
        typificationRaw: d.result,
        contactType: d.classification,
        weight: null,
        color: d.classification.includes('EFECTIVO') && !d.classification.includes('NO') ? 'green' : d.classification.includes('NO CONTACTO') ? 'red' : 'orange',
        observation: d.observation,
        nextCallAt: null,
        commitmentDate: null,
        commitmentAmount: null,
        sourceSystem: 'demo',
        isDemo: true,
      }));
      setItems(mapped.slice((page - 1) * perPage, page * perPage));
      setTotal(mapped.length);
      setLastPage(Math.max(1, Math.ceil(mapped.length / perPage)));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await interactionsService.listInteractions(buildFilters());
      setItems(res.data ?? []);
      setTotal(res.meta?.total ?? 0);
      setLastPage(res.meta?.last_page ?? 1);
    } catch (err) {
      setItems([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : 'Error al consultar gestiones.');
    } finally {
      setLoading(false);
    }
  }, [buildFilters, demoInteractions, page, perPage]);

  useEffect(() => {
    void loadInteractions();
  }, [loadInteractions]);

  const handleExport = async () => {
    if (!isApiMode()) return;
    setExporting(true);
    try {
      await interactionsService.exportInteractionsCsv(buildFilters());
      setFeedback(`CSV exportado (${total.toLocaleString('es-PE')} registros filtrados).`);
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo exportar CSV.');
    } finally {
      setExporting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFromDate('');
    setToDate('');
    setPortfolioFilter('ALL');
    setContactTypeFilter('ALL');
    setTypificationFilter('ALL');
    setSourceFilter('ALL');
    setPage(1);
  };

  const allTypifications = typGroups.flatMap((g) => g.results);

  return (
    <div className="module-page">
      <header className="module-page-header">
        <div>
          <h1 className="module-page-title">Gestiones</h1>
          <p className="cell-subtext">
            Total filtrado: <strong>{total.toLocaleString('es-PE')}</strong> registros
          </p>
        </div>

        <div className="module-header-actions">
          {isApiMode() && (
            <button
              type="button"
              className="btn-primary-action"
              onClick={() => setShowNewModal(true)}
            >
              <Icon name="plus" width={16} height={16} />
              <span>Nueva gestión</span>
            </button>
          )}
          <button
            type="button"
            className="btn-secondary-outline"
            disabled={exporting || total === 0}
            onClick={() => void handleExport()}
          >
            <Icon name="download" width={16} height={16} />
            <span>{exporting ? 'Exportando…' : 'Exportar CSV'}</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="inline-feedback inline-feedback--error" role="alert">
          <Icon name="alertTriangle" width={16} height={16} />
          <span>{error}</span>
        </div>
      )}

      <section className="module-toolbar-card interactions-toolbar" aria-label="Filtros de gestiones">
        <div className="interactions-toolbar-primary">
          <div className="filter-field filter-field--search">
            <label htmlFor="int-search">Búsqueda rápida</label>
            <input
              id="int-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="DNI, titular, operación o teléfono…"
            />
          </div>

          <div className="filter-field">
            <label htmlFor="int-portfolio">Cartera</label>
            <select
              id="int-portfolio"
              value={portfolioFilter}
              onChange={(e) => {
                setPortfolioFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Todas las carteras</option>
              {portfolios.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="int-ctype">Tipo de contacto</label>
            <select
              id="int-ctype"
              value={contactTypeFilter}
              onChange={(e) => {
                setContactTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Todos</option>
              <option value="CONTACTO EFECTIVO">Contacto efectivo</option>
              <option value="CONTACTO NO EFECTIVO">Contacto no efectivo</option>
              <option value="NO CONTACTO">No contacto</option>
            </select>
          </div>

          <div className="interactions-toolbar-actions">
            <button
              type="button"
              className={`btn-secondary-outline${showAdvancedFilters ? ' is-active-filter' : ''}`}
              aria-expanded={showAdvancedFilters}
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
            >
              <Icon name="filter" width={15} height={15} />
              <span>Filtros avanzados</span>
              {activeAdvancedCount > 0 && (
                <span className="filter-count-badge">{activeAdvancedCount}</span>
              )}
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={handleResetFilters}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {showAdvancedFilters && (
          <div className="interactions-toolbar-advanced">
            <div className="filter-field">
              <label htmlFor="int-from">Fecha desde</label>
              <input
                id="int-from"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="int-to">Fecha hasta</label>
              <input
                id="int-to"
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="filter-field filter-field--wide">
              <label htmlFor="int-tip">Tipificación oficial</label>
              <select
                id="int-tip"
                value={typificationFilter}
                onChange={(e) => {
                  setTypificationFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">Todas (17 oficiales)</option>
                {allTypifications.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor="int-source">Origen</label>
              <select
                id="int-source"
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ALL">Todos</option>
                <option value="escarperu_production.gestiones_sp">Escall-Production (CRM)</option>
                <option value="control_manual">Registro manual</option>
                <option value="simulation">Operación trazable</option>
              </select>
            </div>

            <div className="filter-field filter-field--compact">
              <label htmlFor="int-perpage">Por página</label>
              <select
                id="int-perpage"
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value) as 15 | 25 | 50 | 100);
                  setPage(1);
                }}
              >
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        )}
      </section>

      <section className="module-card">
        {loading ? (
          <div className="clients-state-card" role="status">
            <Icon name="spinner" width={24} height={24} className="spin-icon state-icon-primary" />
            <p>Cargando gestiones…</p>
          </div>
        ) : items.length === 0 ? (
          <div className="clients-state-card">
            <p>No se encontraron gestiones con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="table-scroll-wrap">
            <table className="data-table data-table--spacious">
              <thead>
                <tr>
                  <th>Fecha / Hora</th>
                  <th>Documento</th>
                  <th>Titular</th>
                  <th>Cartera</th>
                  <th>Operación</th>
                  <th>Teléfono</th>
                  <th>Tipificación</th>
                  <th>Contacto</th>
                  <th>Asesor / Usuario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div>{item.date ? formatDatePE(item.date) : '—'}</div>
                      <div className="cell-subtext">{item.time ?? '—'}</div>
                    </td>
                    <td>
                      <strong>{item.documentNumber}</strong>
                    </td>
                    <td>
                      {item.clientId ? (
                        <a
                          href={`#/clientes/${item.clientId}`}
                          className="client-link-corporate"
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/clientes/${item.clientId}`);
                          }}
                          title={`Abrir ficha 360° de ${item.clientName}`}
                        >
                          {item.clientName}
                        </a>
                      ) : (
                        <span className="table-muted-text">{item.clientName}</span>
                      )}
                    </td>
                    <td>
                      <div>{item.portfolioName}</div>
                      {item.portfolioCodeRaw && (
                        <div className="cell-subtext">{item.portfolioCodeRaw}</div>
                      )}
                    </td>
                    <td>{item.accountNumber ?? '—'}</td>
                    <td>{item.phone ?? '—'}</td>
                    <td>
                      <div>
                        <strong>{item.typificationCode ?? '—'}</strong> · {item.typificationDescription}
                      </div>
                      {item.weight !== null && (
                        <div className="cell-subtext">Peso {item.weight}</div>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill ${COLOR_BADGE[item.color] ?? 'status-pill--neutral'}`}>
                        {item.contactType}
                      </span>
                    </td>
                    <td>{item.advisorName}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost-sm"
                        onClick={() => setSelected(item)}
                      >
                        Detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="pagination-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <span className="cell-subtext">
            Página <strong>{page}</strong> de <strong>{lastPage}</strong> · Total:{' '}
            <strong>{total.toLocaleString('es-PE')}</strong>
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn-secondary-outline"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </button>
            <button
              type="button"
              className="btn-secondary-outline"
              disabled={page >= lastPage || loading}
              onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
            >
              Siguiente
            </button>
          </div>
        </footer>
      </section>

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2>Detalle de gestión #{selected.id}</h2>
                <p className="cell-subtext">
                  {selected.date ? formatDatePE(selected.date) : '—'} {selected.time ?? ''} · Origen:{' '}
                  {selected.sourceSystem}
                </p>
              </div>
              <button type="button" className="icon-button" onClick={() => setSelected(null)}>
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-box-full" style={{ marginTop: 0 }}>
              <span className="detail-label">Titular y cartera</span>
              <p>
                <strong>{selected.documentNumber}</strong> — {selected.clientName} ·{' '}
                {selected.portfolioName}
                {selected.portfolioCodeRaw ? ` (Campaña: ${selected.portfolioCodeRaw})` : ''}
              </p>
            </div>

            <div className="detail-box-full">
              <span className="detail-label">Tipificación oficial</span>
              <p>
                <strong>{selected.typificationCode ?? '—'}</strong> — {selected.typificationDescription}{' '}
                ({selected.contactType}
                {selected.weight !== null ? ` · Peso ${selected.weight}` : ''})
              </p>
              {selected.typificationRaw && (
                <p className="cell-subtext">Original en origen: {selected.typificationRaw}</p>
              )}
            </div>

            {(selected.commitmentDate || selected.commitmentAmount !== null) && (
              <div className="detail-box-full">
                <span className="detail-label">Compromiso de pago</span>
                <p>
                  Fecha: <strong>{selected.commitmentDate ?? '—'}</strong> · Monto:{' '}
                  <strong>
                    {selected.commitmentAmount !== null
                      ? `S/ ${selected.commitmentAmount.toFixed(2)}`
                      : '—'}
                  </strong>
                </p>
              </div>
            )}

            <div className="detail-box-full">
              <span className="detail-label">Observación</span>
              <p>{selected.observation || 'Sin observación registrada.'}</p>
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn-secondary-outline" onClick={() => setSelected(null)}>
                Cerrar
              </button>
            </footer>
          </section>
        </div>
      )}

      {showNewModal && (
        <NewInteractionModal
          session={session}
          onClose={() => setShowNewModal(false)}
          onCreated={() => {
            setFeedback('Gestión registrada correctamente.');
            setTimeout(() => setFeedback(null), 4000);
            void loadInteractions();
          }}
        />
      )}
    </div>
  );
}
