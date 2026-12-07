import { Icon } from '../../../components/Icon';
import { displayOrEmpty, formatMoneyOrEmpty } from '../services/clientsService';
import type { PaymentPromise } from '../types/client.types';

export interface PromisesTabProps {
  promises: PaymentPromise[];
}

export function PromisesTab({ promises }: PromisesTabProps) {
  if (promises.length === 0) {
    return (
      <div className="tab-empty-state">
        <Icon name="calendar" width={26} height={26} />
        <h3>Sin promesas de pago registradas</h3>
        <p>
          No existen promesas asociadas a este cliente en la fuente actual. Los estados y
          vencimientos se incorporarán cuando se definan las reglas operativas.
        </p>
      </div>
    );
  }

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar">
        <div>
          <h2>Promesas de pago ({promises.length})</h2>
          <p>
            Vista de consulta de promesas vinculadas al cliente y sus operaciones. No se
            calculan vencimientos ni cambios automáticos de estado sin reglas confirmadas.
          </p>
        </div>
      </div>

      <div className="responsive-table-wrap">
        <table className="saas-table">
          <thead>
            <tr>
              <th scope="col">Operación</th>
              <th scope="col">Fecha</th>
              <th scope="col">Monto</th>
              <th scope="col">Estado</th>
              <th scope="col">Observación</th>
            </tr>
          </thead>
          <tbody>
            {promises.map((promise) => (
              <tr key={promise.id}>
                <td data-label="Operación">
                  <span className="mono-code">
                    {displayOrEmpty(promise.operationCode)}
                  </span>
                </td>
                <td data-label="Fecha" className="td-nowrap">
                  {displayOrEmpty(promise.promiseDate)}
                </td>
                <td data-label="Monto" className="td-numeric">
                  <strong>
                    {formatMoneyOrEmpty(promise.amount, promise.currency)}
                  </strong>
                </td>
                <td data-label="Estado">
                  <span className="soft-pill-tag">{displayOrEmpty(promise.status)}</span>
                </td>
                <td data-label="Observación" className="td-observation">
                  {displayOrEmpty(promise.observation)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
