import { Icon } from '../../../components/Icon';
import { displayOrEmpty, formatMoneyOrEmpty } from '../services/clientsService';
import type { Payment } from '../types/client.types';

export interface PaymentsTabProps {
  payments: Payment[];
}

export function PaymentsTab({ payments }: PaymentsTabProps) {
  if (payments.length === 0) {
    return (
      <div className="tab-empty-state">
        <Icon name="creditCard" width={26} height={26} />
        <h3>Sin historial de pagos</h3>
        <p>
          No se encuentran pagos registrados para este cliente en la fuente actual. Esta
          vista es exclusivamente de consulta.
        </p>
      </div>
    );
  }

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar">
        <div>
          <h2>Historial de pagos ({payments.length})</h2>
          <p>
            Diferencia pagos registrados y conciliados según la información entregada por
            la fuente. No permite procesar pagos ni editar montos.
          </p>
        </div>
      </div>

      <div className="responsive-table-wrap">
        <table className="saas-table">
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Operación</th>
              <th scope="col">Monto</th>
              <th scope="col">Canal</th>
              <th scope="col">Referencia</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id}>
                <td data-label="Fecha" className="td-nowrap">
                  {displayOrEmpty(payment.paymentDate)}
                </td>
                <td data-label="Operación">
                  <span className="mono-code">
                    {displayOrEmpty(payment.operationCode)}
                  </span>
                </td>
                <td data-label="Monto" className="td-numeric">
                  <strong>
                    {formatMoneyOrEmpty(payment.amount, payment.currency)}
                  </strong>
                </td>
                <td data-label="Canal">{displayOrEmpty(payment.channel)}</td>
                <td data-label="Referencia">
                  <span className="mono-code">{displayOrEmpty(payment.reference)}</span>
                </td>
                <td data-label="Estado">
                  <span
                    className={`payment-status-pill ${
                      payment.reconciliationStatus === 'Conciliado'
                        ? 'payment-status-pill--reconciled'
                        : payment.reconciliationStatus === 'Registrado'
                          ? 'payment-status-pill--registered'
                          : ''
                    }`}
                  >
                    {displayOrEmpty(payment.reconciliationStatus)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
