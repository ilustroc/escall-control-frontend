import { Icon } from '../../../components/Icon';
import { isApiMode } from '../../../services/apiConfig';
import { displayOrEmpty } from '../services/clientsService';
import type { ClientSearchItem } from '../types/client.types';

export interface ClientResultsTableProps {
  query: string;
  results: ClientSearchItem[];
  onSelectClient: (clientId: string) => void;
}

export function ClientResultsTable({
  query,
  results,
  onSelectClient,
}: ClientResultsTableProps) {
  return (
    <section
      className="client-results-card"
      aria-labelledby="client-results-heading"
    >
      <header className="client-results-header">
        <div>
          <h2 id="client-results-heading">Coincidencias encontradas</h2>
          <p>
            Mostrando <strong>{results.length}</strong>{' '}
            {results.length === 1 ? 'resultado' : 'resultados'} para{' '}
            <strong>&ldquo;{query}&rdquo;</strong>. Selecciona un cliente para abrir su
            ficha 360°.
          </p>
        </div>
        {!isApiMode() && (
          <span className="demo-data-badge">
            <Icon name="info" width={14} height={14} />
            <span>Datos de demostración</span>
          </span>
        )}
      </header>

      <div className="responsive-table-wrap">
        <table className="saas-table">
          <thead>
            <tr>
              <th scope="col">DNI</th>
              <th scope="col">Nombres y apellidos</th>
              <th scope="col">Cartera</th>
              <th scope="col">Operaciones</th>
              <th scope="col">Asesor asignado</th>
              <th scope="col" className="th-action">
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((client) => (
              <tr key={client.id}>
                <td data-label="DNI">
                  <span className="mono-code">{client.documentNumber}</span>
                </td>
                <td data-label="Nombres y apellidos">
                  <strong className="table-primary-text">{client.fullName}</strong>
                </td>
                <td data-label="Cartera">
                  <span className="soft-pill-tag">
                    {displayOrEmpty(client.portfolio)}
                  </span>
                </td>
                <td data-label="Operaciones">
                  <span className="count-pill">
                    {client.operationsCount}{' '}
                    {client.operationsCount === 1 ? 'operación' : 'operaciones'}
                  </span>
                </td>
                <td data-label="Asesor asignado">
                  {displayOrEmpty(client.assignedAdvisorName)}
                </td>
                <td data-label="Acción" className="td-action">
                  <button
                    type="button"
                    className="btn-table-action"
                    onClick={() => onSelectClient(client.id)}
                  >
                    <span>Ver ficha</span>
                    <Icon name="arrow" width={15} height={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
