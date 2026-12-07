import { useMemo, useState } from 'react';
import { MetricKpiCard } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { APP_DATA_MODE, API_BASE_URL } from '../../services/apiConfig';
import type { SyncJobStatus } from '../../types/domain';
import { formatDatePE } from '../../utils/formatters';

const STATUS_CLASS: Record<SyncJobStatus, string> = {
  Completado: 'status-pill--success',
  'En ejecución': 'status-pill--info',
  Pendiente: 'status-pill--neutral',
  'Con observaciones': 'status-pill--warning',
  Fallido: 'status-pill--error',
};

const DISPLAY_STATUS: Record<SyncJobStatus, string> = {
  Completado: 'Completado',
  'En ejecución': 'En ejecución',
  Pendiente: 'Programado',
  'Con observaciones': 'Con observaciones',
  Fallido: 'Fallido',
};

export function ControlCenterPage() {
  const { syncJobs, triggerDemoSync } = useDemoStore();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const crmConnected = APP_DATA_MODE === 'api' && Boolean(API_BASE_URL);

  const filteredJobs = useMemo(
    () =>
      syncJobs.filter((job) => {
        if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
        if (dateFilter && !job.startedAt.startsWith(dateFilter)) return false;
        return true;
      }),
    [syncJobs, statusFilter, dateFilter]
  );

  const selectedJob = syncJobs.find((j) => j.id === selectedJobId) ?? null;
  const lastCompleted = syncJobs.find((j) => j.status === 'Completado');
  const nextScheduled = syncJobs.find((j) => j.status === 'Pendiente');
  const failedCount = syncJobs.filter((j) => j.status === 'Fallido').length;
  const isRunning = syncJobs.some((j) => j.status === 'En ejecución');

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Centro de control</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-primary-action"
            disabled={isRunning}
            onClick={() => triggerDemoSync('Sincronización de cartera y operaciones')}
          >
            <Icon
              name={isRunning ? 'spinner' : 'refresh'}
              width={16}
              height={16}
              className={isRunning ? 'spin-icon' : undefined}
            />
            <span>{isRunning ? 'En ejecución…' : 'Reintentar sincronización'}</span>
          </button>
        </div>
      </header>

      <div className="kpi-grid-4">
        <MetricKpiCard
          label="Conexión CRM"
          value={crmConnected ? 'Conectado' : 'Sin conexión'}
          sublabel={crmConnected ? 'Servicio activo' : 'Servicio remoto no enlazado'}
          icon={<Icon name="plug" width={18} height={18} />}
          tone={crmConnected ? 'green' : 'amber'}
        />
        <MetricKpiCard
          label="Última sincronización"
          value={lastCompleted ? lastCompleted.finishedAt?.slice(11, 16) ?? '—' : '—'}
          sublabel={lastCompleted ? formatDatePE(lastCompleted.startedAt.slice(0, 10)) : 'Sin registros'}
          icon={<Icon name="checkCircle" width={18} height={18} />}
          tone="green"
        />
        <MetricKpiCard
          label="Próxima ejecución"
          value={nextScheduled ? nextScheduled.startedAt.slice(11, 16) : '—'}
          sublabel={nextScheduled ? 'Programado' : 'Sin programación'}
          icon={<Icon name="history" width={18} height={18} />}
          tone="blue"
        />
        <MetricKpiCard
          label="Procesos con error"
          value={failedCount}
          sublabel={`${syncJobs.length} ejecuciones`}
          icon={<Icon name="alertTriangle" width={18} height={18} />}
          tone={failedCount > 0 ? 'red' : 'green'}
        />
      </div>

      <section className="module-card" aria-labelledby="sync-history-title">
        <div className="module-card-header">
          <h2 id="sync-history-title" className="module-card-title">
            Historial de ejecuciones
          </h2>

          <div className="inline-filters">
            <label className="filter-field">
              <span>Fecha</span>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </label>
            <label className="filter-field">
              <span>Estado</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Todos</option>
                <option value="Completado">Completado</option>
                <option value="En ejecución">En ejecución</option>
                <option value="Pendiente">Programado</option>
                <option value="Con observaciones">Con observaciones</option>
                <option value="Fallido">Fallido</option>
              </select>
            </label>
            {(statusFilter !== 'ALL' || dateFilter) && (
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => {
                  setStatusFilter('ALL');
                  setDateFilter('');
                }}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Proceso</th>
                <th>Inicio</th>
                <th>Duración</th>
                <th>Procesados</th>
                <th>Nuevos</th>
                <th>Actualizados</th>
                <th>Observados</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <strong>{job.processName}</strong>
                    <div className="cell-subtext">{job.source}</div>
                  </td>
                  <td className="mono-cell">{formatDatePE(job.startedAt)}</td>
                  <td>{job.durationSec > 0 ? `${job.durationSec}s` : '—'}</td>
                  <td>{job.processedCount}</td>
                  <td>{job.newCount}</td>
                  <td>{job.updatedCount}</td>
                  <td>{job.observedCount}</td>
                  <td>
                    <span className={`status-pill ${STATUS_CLASS[job.status]}`}>
                      {DISPLAY_STATUS[job.status]}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => setSelectedJobId(job.id)}
                      >
                        Detalle
                      </button>
                      {job.status === 'Fallido' && (
                        <button
                          type="button"
                          className="table-action-link"
                          onClick={() => triggerDemoSync(`Reintento: ${job.processName}`)}
                        >
                          Reintentar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={9} className="table-empty-cell">
                    No existen ejecuciones para los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedJob && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedJobId(null)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sync-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="sync-detail-title">{selectedJob.processName}</h2>
                <p className="cell-subtext">
                  {selectedJob.id} · {selectedJob.source}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle"
                onClick={() => setSelectedJobId(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-grid-2">
              <div>
                <span className="detail-label">Estado</span>
                <p>
                  <span className={`status-pill ${STATUS_CLASS[selectedJob.status]}`}>
                    {DISPLAY_STATUS[selectedJob.status]}
                  </span>
                </p>
              </div>
              <div>
                <span className="detail-label">Duración</span>
                <p>{selectedJob.durationSec > 0 ? `${selectedJob.durationSec}s` : '—'}</p>
              </div>
              <div>
                <span className="detail-label">Inicio</span>
                <p className="mono-cell">{formatDatePE(selectedJob.startedAt)}</p>
              </div>
              <div>
                <span className="detail-label">Finalización</span>
                <p className="mono-cell">
                  {selectedJob.finishedAt ? formatDatePE(selectedJob.finishedAt) : 'En curso'}
                </p>
              </div>
              <div>
                <span className="detail-label">Registros</span>
                <p>
                  Procesados: {selectedJob.processedCount} · Nuevos: {selectedJob.newCount} ·
                  Actualizados: {selectedJob.updatedCount} · Observados: {selectedJob.observedCount}
                </p>
              </div>
              <div>
                <span className="detail-label">Observación</span>
                <p>{selectedJob.errorMessage ?? 'Sin errores reportados.'}</p>
              </div>
            </div>

            <footer className="modal-footer">
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => setSelectedJobId(null)}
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
