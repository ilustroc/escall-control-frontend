import { useMemo, useState } from 'react';
import { MetricKpiCard } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { useAppRouter } from '../../router/RouterContext';
import { alertsService } from '../../services/alertsService';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import type { AlertPriority, OperationalAlert } from '../../types/domain';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';

const PRIORITY_CLASS: Record<AlertPriority, string> = {
  Crítica: 'status-pill--error',
  Alta: 'status-pill--warning',
  Media: 'status-pill--info',
  Informativa: 'status-pill--neutral',
};

export function AlertsPage({ session }: { session: Session }) {
  const { alerts, acknowledgeAlert, reloadStore } = useDemoStore();
  const { navigate } = useAppRouter();

  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selected, setSelected] = useState<OperationalAlert | null>(null);
  const [feedback, setFeedback] = useState('');
  const [evaluating, setEvaluating] = useState(false);

  const handleEvaluateAlerts = async () => {
    if (!isApiMode()) return;
    setEvaluating(true);
    try {
      const res = await apiFetch<{ data?: { evaluatedTypes?: number } }>('/api/alerts/evaluate', {
        method: 'POST',
      });
      reloadStore();
      setFeedback(
        `Evaluación completada: ${res.data?.evaluatedTypes ?? 0} regla(s) operativa(s) actualizadas.`
      );
      setTimeout(() => setFeedback(''), 3500);
    } catch {
      setFeedback('No se pudieron recalcular las alertas operativas en este momento.');
      setTimeout(() => setFeedback(''), 3500);
    } finally {
      setEvaluating(false);
    }
  };

  const filtered = useMemo(
    () =>
      alerts.filter((a) => {
        if (priorityFilter !== 'ALL' && a.priority !== priorityFilter) return false;
        if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
        return true;
      }),
    [alerts, priorityFilter, statusFilter]
  );

  const activeCount = alerts.filter((a) => a.status === 'Activa').length;
  const criticalCount = alerts.filter(
    (a) => a.status === 'Activa' && a.priority === 'Crítica'
  ).length;
  const ackCount = alerts.filter((a) => a.status === 'Reconocida').length;

  const handleAck = async (alert: OperationalAlert) => {
    await alertsService.acknowledge(alert.id, session.name);
    acknowledgeAlert(alert.id, session.name);
    if (selected?.id === alert.id) {
      setSelected({
        ...alert,
        status: 'Reconocida',
        acknowledgedBy: session.name,
        acknowledgedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
    }
    setFeedback(`Alerta ${alert.id} reconocida.`);
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <div>
          <h1 className="module-page-title">Alertas</h1>
          <p className="module-page-subtitle">
            Alertas operativas generadas desde reglas de cartera, promesas, contactabilidad y pagos.
          </p>
        </div>

        <div className="module-header-actions">
          {isApiMode() && (
            <button
              type="button"
              className="btn-primary-action"
              disabled={evaluating}
              onClick={() => void handleEvaluateAlerts()}
            >
              <Icon name="refresh" width={15} height={15} />
              <span>{evaluating ? 'Evaluando…' : 'Evaluar alertas'}</span>
            </button>
          )}
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => navigate('/notificaciones')}
          >
            <Icon name="bell" width={15} height={15} />
            <span>Notificaciones</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="kpi-grid-4">
        <MetricKpiCard
          label="Total de alertas"
          value={alerts.length}
          sublabel="Registradas"
          icon={<Icon name="layers" width={18} height={18} />}
          tone="blue"
        />
        <MetricKpiCard
          label="Pendientes"
          value={activeCount}
          sublabel="Por revisar"
          icon={<Icon name="bell" width={18} height={18} />}
          tone="amber"
        />
        <MetricKpiCard
          label="Críticas"
          value={criticalCount}
          sublabel="Atención inmediata"
          icon={<Icon name="xCircle" width={18} height={18} />}
          tone="red"
        />
        <MetricKpiCard
          label="Reconocidas"
          value={ackCount}
          sublabel="Atendidas"
          icon={<Icon name="checkCircle" width={18} height={18} />}
          tone="green"
        />
      </div>

      <section className="module-toolbar-card" aria-label="Filtros de alertas">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Prioridad</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="ALL">Todas</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Informativa">Informativa</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="Activa">Pendiente</option>
              <option value="Reconocida">Reconocida</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card" aria-labelledby="alerts-table-title">
        <div className="module-card-header">
          <h2 id="alerts-table-title" className="module-card-title">
            Listado ({filtered.length})
          </h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Descripción</th>
                <th>Módulo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((alert) => (
                <tr key={alert.id}>
                  <td className="mono-cell">{formatDatePE(alert.createdAt)}</td>
                  <td>
                    <strong>{alert.type}</strong>
                  </td>
                  <td>
                    <span className={`status-pill ${PRIORITY_CLASS[alert.priority]}`}>
                      {alert.priority}
                    </span>
                  </td>
                  <td>
                    <strong>{alert.title}</strong>
                    <div className="cell-subtext">{alert.description}</div>
                  </td>
                  <td>{alert.relatedModule}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        alert.status === 'Activa'
                          ? 'status-pill--warning'
                          : 'status-pill--success'
                      }`}
                    >
                      {alert.status === 'Activa' ? 'Pendiente' : 'Reconocida'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="alert-action-btn alert-action-btn--review"
                        title="Revisar detalle completo de la alerta"
                        onClick={() => setSelected(alert)}
                      >
                        <Icon name="eye" width={14} height={14} />
                        <span>Revisar</span>
                      </button>
                      <button
                        type="button"
                        className="alert-action-btn alert-action-btn--go"
                        title={`Ir al módulo ${alert.relatedModule}`}
                        onClick={() => navigate(alert.relatedPath)}
                      >
                        <Icon name="chevronRight" width={14} height={14} />
                        <span>Ir</span>
                      </button>
                      {alert.status === 'Activa' && (
                        <button
                          type="button"
                          className="alert-action-btn alert-action-btn--ack"
                          title="Marcar alerta como atendida y reconocida"
                          onClick={() => handleAck(alert)}
                        >
                          <Icon name="check" width={14} height={14} />
                          <span>Reconocer</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="table-empty-cell">
                    No existen alertas para los filtros seleccionados.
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
            aria-labelledby="alert-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="alert-detail-title">{selected.title}</h2>
                <p className="cell-subtext">
                  {selected.id} · Registro: {selected.relatedEntityId}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle de alerta"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <div className="detail-grid-2">
              <div>
                <span className="detail-label">Tipo</span>
                <p>{selected.type}</p>
              </div>
              <div>
                <span className="detail-label">Prioridad</span>
                <p>
                  <span className={`status-pill ${PRIORITY_CLASS[selected.priority]}`}>
                    {selected.priority}
                  </span>
                </p>
              </div>
              <div>
                <span className="detail-label">Módulo</span>
                <p>{selected.relatedModule}</p>
              </div>
              <div>
                <span className="detail-label">Estado</span>
                <p>
                  {selected.status === 'Activa' ? 'Pendiente' : 'Reconocida'}
                  {selected.acknowledgedBy &&
                    ` · ${selected.acknowledgedBy} (${formatDatePE(selected.acknowledgedAt)})`}
                </p>
              </div>
            </div>

            <div className="detail-box-full">
              <span className="detail-label">Detalle</span>
              <p>{selected.description}</p>
            </div>

            <footer className="modal-footer">
              {selected.status === 'Activa' && (
                <button
                  type="button"
                  className="btn-primary-action"
                  onClick={() => handleAck(selected)}
                >
                  <Icon name="check" width={16} height={16} />
                  <span>Reconocer</span>
                </button>
              )}
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => {
                  const path = selected.relatedPath;
                  setSelected(null);
                  navigate(path);
                }}
              >
                Ir a {selected.relatedModule}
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
