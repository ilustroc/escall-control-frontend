import { useMemo, useState } from 'react';
import { MetricKpiCard } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import { useAppRouter } from '../../router/RouterContext';
import type {
  GeneratedDocumentRecord,
  GlobalPaymentRecord,
  PaymentReconciliationStatus,
} from '../../types/domain';
import { generateLocalPdfBlob, triggerBlobDownload } from '../../utils/documentEngine';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';
import { formatMoneyOrEmpty } from '../clients/services/clientsService';

const PAYMENT_BADGE: Record<PaymentReconciliationStatus, string> = {
  Conciliado: 'status-pill--success',
  Registrado: 'status-pill--info',
  Observado: 'status-pill--warning',
};

export function PaymentsPage({ session }: { session: Session }) {
  const { payments, addGeneratedDocument } = useDemoStore();
  const { navigate } = useAppRouter();

  const [query, setQuery] = useState('');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<GlobalPaymentRecord | null>(null);
  const [receiptFeedback, setReceiptFeedback] = useState('');

  const scopedPayments = useMemo(() => {
    if (session.role === 'Asesor' && session.advisorId) {
      return payments.filter((p) => p.advisorId === session.advisorId);
    }
    return payments;
  }, [payments, session.role, session.advisorId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedPayments.filter((p) => {
      if (portfolioFilter !== 'ALL' && p.portfolio !== portfolioFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${p.clientName} ${p.clientDni} ${p.operationCode} ${p.transactionCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedPayments, query, portfolioFilter, statusFilter]);

  const totalAmount = scopedPayments.reduce((acc, p) => acc + p.amount, 0);
  const reconciledCount = scopedPayments.filter((p) => p.status === 'Conciliado').length;
  const pendingCount = scopedPayments.filter((p) => p.status === 'Registrado').length;
  const observedCount = scopedPayments.filter((p) => p.status === 'Observado').length;

  const handleGenerateReceipt = (payment: GlobalPaymentRecord) => {
    const docCode = `DOC-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const variables: Record<string, string> = {
      '${cliente_nombre}': payment.clientName,
      '${cliente_dni}': payment.clientDni,
      '${operacion}': payment.operationCode,
      '${cartera}': payment.portfolio,
      '${monto_pagado}': formatMoneyOrEmpty(payment.amount, payment.currency),
      '${fecha_pago}': formatDatePE(payment.paymentDate),
      '${codigo_transaccion}': payment.transactionCode,
      '${estado_conciliacion}': payment.status,
      '${fecha_generacion}': formatDatePE(nowStr),
      '${usuario_generador}': session.name,
    };

    const blob = generateLocalPdfBlob({
      title: 'Constancia Interna de Pago',
      code: docCode,
      documentType: 'Constancia interna de pago',
      templateName: 'Constancia Interna de Pago (v1.2)',
      variables,
    });
    triggerBlobDownload(blob, `${docCode}_${payment.transactionCode}.pdf`);

    const docRecord: GeneratedDocumentRecord = {
      id: `doc-${Date.now()}`,
      code: docCode,
      documentType: 'Constancia interna de pago',
      templateId: 'TPL-001',
      templateName: 'Constancia Interna de Pago',
      templateVersion: '1.2',
      generatedBy: session.name,
      createdAt: nowStr,
      format: 'PDF',
      engine: 'Motor local (jsPDF - Demostración)',
      status: 'Completado',
      clientId: payment.clientId,
      clientName: payment.clientName,
      operationCode: payment.operationCode,
      errorMessage: null,
      variablesPayload: variables,
      isDemo: true,
    };
    addGeneratedDocument(docRecord);
    setReceiptFeedback(`Constancia ${docCode} descargada y registrada en Historial documental.`);
    setTimeout(() => setReceiptFeedback(''), 4000);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Pagos</h1>
      </header>

      {receiptFeedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{receiptFeedback}</span>
        </div>
      )}

      <div className="kpi-grid-4">
        <MetricKpiCard
          label="Total abonos"
          value={formatMoneyOrEmpty(totalAmount, 'PEN')}
          sublabel={`${scopedPayments.length} registros`}
          icon={<Icon name="wallet" width={18} height={18} />}
          tone="blue"
        />
        <MetricKpiCard
          label="Conciliados"
          value={reconciledCount}
          sublabel="Verificados"
          icon={<Icon name="checkCircle" width={18} height={18} />}
          tone="green"
        />
        <MetricKpiCard
          label="Registrados"
          value={pendingCount}
          sublabel="Por conciliar"
          icon={<Icon name="creditCard" width={18} height={18} />}
          tone="blue"
        />
        <MetricKpiCard
          label="Observados"
          value={observedCount}
          sublabel="En revisión"
          icon={<Icon name="alertTriangle" width={18} height={18} />}
          tone="amber"
        />
      </div>

      <section className="module-toolbar-card" aria-label="Filtros de pagos">
        <div className="toolbar-filters-row">
          <label className="filter-field filter-field--grow">
            <span>Buscar</span>
            <input
              type="search"
              placeholder="DNI, cliente, operación o transacción"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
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

          <label className="filter-field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="Conciliado">Conciliado</option>
              <option value="Registrado">Registrado</option>
              <option value="Observado">Observado</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card" aria-labelledby="payments-table-title">
        <div className="module-card-header">
          <h2 id="payments-table-title" className="module-card-title">
            Abonos ({filtered.length})
          </h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha pago</th>
                <th>Cliente</th>
                <th>DNI</th>
                <th>Operación</th>
                <th>Cartera</th>
                <th>Monto</th>
                <th>Transacción</th>
                <th>Estado</th>
                <th>Conciliación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td className="mono-cell">{formatDatePE(item.paymentDate)}</td>
                  <td>
                    <strong>{item.clientName}</strong>
                  </td>
                  <td className="mono-cell">{item.clientDni}</td>
                  <td className="mono-cell">{item.operationCode}</td>
                  <td>{item.portfolio}</td>
                  <td>
                    <strong>{formatMoneyOrEmpty(item.amount, item.currency)}</strong>
                  </td>
                  <td className="mono-cell">{item.transactionCode}</td>
                  <td>
                    <span className={`status-pill ${PAYMENT_BADGE[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="mono-cell">
                    {item.reconciliationDate ? formatDatePE(item.reconciliationDate) : 'Sin información'}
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
                        onClick={() => handleGenerateReceipt(item)}
                      >
                        Constancia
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
                  <td colSpan={10} className="table-empty-cell">
                    No existen pagos registrados.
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
            aria-labelledby="payment-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <div>
                <h2 id="payment-detail-title">Detalle de pago</h2>
                <p className="cell-subtext">
                  {selected.transactionCode} · {selected.channel}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle de pago"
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
                  <span className={`status-pill ${PAYMENT_BADGE[selected.status]}`}>
                    {selected.status}
                  </span>
                </p>
              </div>
              <div>
                <span className="detail-label">Monto</span>
                <p>
                  <strong>{formatMoneyOrEmpty(selected.amount, selected.currency)}</strong>
                </p>
              </div>
              <div>
                <span className="detail-label">Operación / Cartera</span>
                <p>
                  {selected.operationCode} · {selected.portfolio}
                </p>
              </div>
              <div>
                <span className="detail-label">Fecha de pago</span>
                <p className="mono-cell">{formatDatePE(selected.paymentDate)}</p>
              </div>
              <div>
                <span className="detail-label">Fecha de conciliación</span>
                <p className="mono-cell">
                  {selected.reconciliationDate
                    ? formatDatePE(selected.reconciliationDate)
                    : 'Sin información'}
                </p>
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
                onClick={() => handleGenerateReceipt(selected)}
              >
                <Icon name="fileText" width={16} height={16} />
                <span>Generar constancia PDF</span>
              </button>
              <button
                type="button"
                className="btn-secondary-outline"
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
