import { useState } from 'react';
import { Icon } from '../../../components/Icon';
import { displayOrEmpty } from '../services/clientsService';
import type { ContactPhone } from '../types/client.types';

export interface PhonesTabProps {
  phones: ContactPhone[];
}

export function PhonesTab({ phones }: PhonesTabProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState('');

  async function handleCopyPhone(phone: ContactPhone) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(phone.number);
      }
      setCopiedId(phone.id);
      setCopyMessage(`Número telefónico ${phone.number} copiado al portapapeles.`);
      setTimeout(() => {
        setCopiedId((current) => (current === phone.id ? null : current));
      }, 2200);
    } catch {
      setCopyMessage(
        `No fue posible copiar automáticamente el número ${phone.number}.`
      );
    }
  }

  if (phones.length === 0) {
    return (
      <div className="tab-empty-state">
        <Icon name="phone" width={26} height={26} />
        <h3>Sin teléfonos registrados</h3>
        <p>
          No se registran números telefónicos disponibles para este cliente en la fuente
          actual.
        </p>
      </div>
    );
  }

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar">
        <div>
          <h2>Teléfonos de contacto ({phones.length})</h2>
          <p>
            Visualización de solo consulta. La prioridad y clasificación telefónica se
            conservan tal como provienen de la fuente sin modificaciones automáticas.
          </p>
        </div>
      </div>

      <div className="responsive-table-wrap">
        <table className="saas-table">
          <thead>
            <tr>
              <th scope="col">Número telefónico</th>
              <th scope="col">Tipo</th>
              <th scope="col">Estado</th>
              <th scope="col">Prioridad</th>
              <th scope="col">Última gestión</th>
              <th scope="col">Resultado de contacto</th>
              <th scope="col" className="th-action">
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {phones.map((phone) => {
              const isCopied = copiedId === phone.id;

              return (
                <tr key={phone.id}>
                  <td data-label="Número telefónico">
                    <strong className="mono-code">{displayOrEmpty(phone.number)}</strong>
                  </td>
                  <td data-label="Tipo">{displayOrEmpty(phone.type)}</td>
                  <td data-label="Estado">
                    <span className="soft-pill-tag">{displayOrEmpty(phone.status)}</span>
                  </td>
                  <td data-label="Prioridad">{displayOrEmpty(phone.priority)}</td>
                  <td data-label="Última gestión">
                    {displayOrEmpty(phone.lastInteractionDate)}
                  </td>
                  <td data-label="Resultado de contacto">
                    {displayOrEmpty(phone.contactResult)}
                  </td>
                  <td data-label="Acción" className="td-action">
                    <button
                      type="button"
                      className={`btn-copy-phone ${isCopied ? 'is-copied' : ''}`}
                      aria-label={`Copiar número ${phone.number}`}
                      onClick={() => handleCopyPhone(phone)}
                    >
                      <Icon name={isCopied ? 'check' : 'copy'} width={15} height={15} />
                      <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copyMessage}
      </span>
    </div>
  );
}
