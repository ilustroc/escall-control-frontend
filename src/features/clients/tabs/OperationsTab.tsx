import { useState } from 'react';
import { Icon } from '../../../components/Icon';
import { displayOrEmpty, formatMoneyOrEmpty } from '../services/clientsService';
import type { Operation } from '../types/client.types';

export interface OperationsTabProps {
  operations: Operation[];
}

export function OperationsTab({ operations }: OperationsTabProps) {
  const [selectedOpId, setSelectedOpId] = useState<string | null>(
    operations[0]?.id ?? null
  );

  if (operations.length === 0) {
    return (
      <div className="tab-empty-state">
        <Icon name="layers" width={26} height={26} />
        <h3>Sin operaciones registradas</h3>
        <p>No existen operaciones asociadas a este cliente en la fuente actual.</p>
      </div>
    );
  }

  const selectedOperation =
    operations.find((op) => op.id === selectedOpId) ?? operations[0];

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar">
        <div>
          <h2>Operaciones asociadas ({operations.length})</h2>
          <p>
            Un cliente puede registrar múltiples operaciones independientes bajo el mismo
            DNI. Los campos de deuda se presentan por separado sin aplicar fórmulas no
            autorizadas.
          </p>
        </div>
      </div>

      <div className="responsive-table-wrap">
        <table className="saas-table">
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Cartera</th>
              <th scope="col">Entidad</th>
              <th scope="col">Producto</th>
              <th scope="col">Situación</th>
              <th scope="col">Deuda capital</th>
              <th scope="col">Deuda total</th>
              <th scope="col" className="th-action">
                Detalle
              </th>
            </tr>
          </thead>
          <tbody>
            {operations.map((op) => {
              const isSelected = op.id === selectedOperation.id;

              return (
                <tr key={op.id} className={isSelected ? 'is-selected-row' : ''}>
                  <td data-label="Código">
                    <span className="mono-code">{displayOrEmpty(op.operationCode)}</span>
                  </td>
                  <td data-label="Cartera">{displayOrEmpty(op.portfolio)}</td>
                  <td data-label="Entidad">{displayOrEmpty(op.entity)}</td>
                  <td data-label="Producto">
                    <div className="cell-stacked">
                      <strong>{displayOrEmpty(op.product)}</strong>
                      <small>{displayOrEmpty(op.subProduct)}</small>
                    </div>
                  </td>
                  <td data-label="Situación">
                    <span className="soft-pill-tag">
                      {displayOrEmpty(op.judicialStatus)}
                    </span>
                  </td>
                  <td data-label="Deuda capital" className="td-numeric">
                    {formatMoneyOrEmpty(op.capitalDebt, op.currency)}
                  </td>
                  <td data-label="Deuda total" className="td-numeric">
                    <strong>{formatMoneyOrEmpty(op.totalDebt, op.currency)}</strong>
                  </td>
                  <td data-label="Detalle" className="td-action">
                    <button
                      type="button"
                      className={`btn-table-action ${isSelected ? 'is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedOpId(op.id)}
                    >
                      {isSelected ? 'Seleccionada' : 'Ver detalle'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedOperation && (
        <section
          className="detail-section-card operation-detail-card"
          aria-labelledby="operation-detail-title"
        >
          <header className="detail-section-header">
            <Icon name="fileChart" width={18} height={18} />
            <h3 id="operation-detail-title">
              Detalle de operación:{' '}
              <span className="mono-code">{selectedOperation.operationCode}</span>
            </h3>
          </header>

          <dl className="detail-dl detail-dl--3col">
            <div className="detail-dl-row">
              <dt>Cosecha</dt>
              <dd>{displayOrEmpty(selectedOperation.vintage)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Sub-cosecha</dt>
              <dd>{displayOrEmpty(selectedOperation.subVintage)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Fecha de compra</dt>
              <dd>{displayOrEmpty(selectedOperation.purchaseDate)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Tipo de deuda</dt>
              <dd>{displayOrEmpty(selectedOperation.debtType)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Año de castigo</dt>
              <dd>{displayOrEmpty(selectedOperation.writeOffYear)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Rango de capital</dt>
              <dd>{displayOrEmpty(selectedOperation.capitalRange)}</dd>
            </div>
            <div className="detail-dl-row">
              <dt>Deuda capital</dt>
              <dd>
                {formatMoneyOrEmpty(
                  selectedOperation.capitalDebt,
                  selectedOperation.currency
                )}
              </dd>
            </div>
            <div className="detail-dl-row">
              <dt>Deuda total</dt>
              <dd>
                {formatMoneyOrEmpty(
                  selectedOperation.totalDebt,
                  selectedOperation.currency
                )}
              </dd>
            </div>
            <div className="detail-dl-row">
              <dt>Saldo pendiente</dt>
              <dd>
                {formatMoneyOrEmpty(
                  selectedOperation.pendingBalance,
                  selectedOperation.currency
                )}
              </dd>
            </div>
            <div className="detail-dl-row">
              <dt>Descuento referencial</dt>
              <dd>
                {formatMoneyOrEmpty(
                  selectedOperation.discountAmount,
                  selectedOperation.currency
                )}
              </dd>
            </div>
            <div className="detail-dl-row">
              <dt>Estado de pago</dt>
              <dd>{displayOrEmpty(selectedOperation.paymentStatusLabel)}</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
}
