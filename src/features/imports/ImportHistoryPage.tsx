import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import type { ImportJobRecord, ImportStatus } from '../../types/domain';
import { downloadCsvFile } from '../../utils/fileParsers';
import { formatDatePE } from '../../utils/formatters';

const IMPORT_BADGE: Record<ImportStatus, string> = {
  Completado: 'status-pill--success',
  'Con observaciones': 'status-pill--warning',
  Fallido: 'status-pill--error',
};

export function ImportHistoryPage() {
  const { imports } = useDemoStore();
  const { navigate } = useAppRouter();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selected, setSelected] = useState<ImportJobRecord | null>(null);

  const filtered = useMemo(
    () =>
      imports.filter((item) => {
        if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        if (typeFilter !== 'ALL' && item.importType !== typeFilter) return false;
        return true;
      }),
    [imports, statusFilter, typeFilter]
  );

  const handleDownloadErrors = (job: ImportJobRecord) => {
    downloadCsvFile(
      `observaciones_${job.id}.csv`,
      ['Fila', 'Columna', 'Observacion'],
      job.errors.map((e) => [e.row, e.column, e.message])
    );
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Historial de importaciones</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => navigate('/carga-datos')}
          >
            <Icon name="upload" width={16} height={16} />
            <span>Nueva carga</span>
          </button>
        </div>
      </header>

      <section className="module-toolbar-card">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Tipo</span>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="ALL">Todos</option>
              <option value="Asignaciones">Asignaciones</option>
              <option value="Pagos">Pagos</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Estado</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">Todos</option>
              <option value="Completado">Completado</option>
              <option value="Con observaciones">Con observaciones</option>
              <option value="Fallido">Fallido</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card">
        <div className="module-card-header">
          <h2 className="module-card-title">Cargas registradas ({filtered.length})</h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Archivo</th>
                <th>Tipo</th>
                <th>Cartera</th>
                <th>Responsable</th>
                <th>Registros</th>
                <th>Estado</th>
                <th>Observaciones</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id}>
                  <td className="mono-cell">{formatDatePE(job.date)}</td>
                  <td>
                    <strong>{job.fileName}</strong>
                    <div className="cell-subtext">Periodo: {job.period}</div>
                  </td>
                  <td>{job.importType}</td>
                  <td>{job.portfolio}</td>
                  <td>{job.responsibleUser}</td>
                  <td>
                    {job.validRows}/{job.totalRows} válidos
                    {job.observedRows > 0 && (
                      <div className="cell-subtext">{job.observedRows} observados</div>
                    )}
                  </td>
                  <td>
                    <span className={`status-pill ${IMPORT_BADGE[job.status]}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="cell-truncate">{job.observations}</td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => setSelected(job)}
                      >
                        Ver detalle
                      </button>
                      {job.errors.length > 0 && (
                        <button
                          type="button"
                          className="table-action-link"
                          onClick={() => handleDownloadErrors(job)}
                        >
                          Descargar obs.
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="table-empty-cell">
                    No existen importaciones para los filtros aplicados.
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
            aria-labelledby="import-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="import-detail-title">Detalle de importación</h2>
                <p className="cell-subtext">
                  {selected.fileName} · ID: {selected.id}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle de importación"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-grid-4">
              <div className="mini-stat-box">
                <span>Total filas</span>
                <strong>{selected.totalRows}</strong>
              </div>
              <div className="mini-stat-box">
                <span>Válidos</span>
                <strong>{selected.validRows}</strong>
              </div>
              <div className="mini-stat-box">
                <span>Observados</span>
                <strong>{selected.observedRows}</strong>
              </div>
              <div className="mini-stat-box">
                <span>Duplicados</span>
                <strong>{selected.duplicateRows}</strong>
              </div>
            </div>

            {selected.errors.length > 0 ? (
              <div className="detail-box-full">
                <span className="detail-label">
                  Detalle de errores / observaciones ({selected.errors.length})
                </span>
                <ul className="compact-error-list">
                  {selected.errors.map((err, i) => (
                    <li key={i}>
                      Fila {err.row} · <strong>{err.column}</strong>: {err.message}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="detail-box-full">
                <span className="detail-label">Resultado</span>
                <p>No se registraron errores en esta carga.</p>
              </div>
            )}

            <footer className="modal-footer">
              {selected.errors.length > 0 && (
                <button
                  type="button"
                  className="btn-primary-action"
                  onClick={() => handleDownloadErrors(selected)}
                >
                  <Icon name="download" width={16} height={16} />
                  <span>Descargar observaciones (CSV)</span>
                </button>
              )}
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
