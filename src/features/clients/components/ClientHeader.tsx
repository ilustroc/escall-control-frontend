import { useState } from 'react';
import { Icon } from '../../../components/Icon';
import { formatDatePE } from '../../../utils/formatters';
import { displayOrEmpty } from '../services/clientsService';
import type { Client } from '../types/client.types';

export interface ClientHeaderProps {
  client: Client;
  onNewSearch: () => void;
}

function getClientInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ClientHeader({ client, onNewSearch }: ClientHeaderProps) {
  const initials = getClientInitials(client.fullName);
  const [copiedDni, setCopiedDni] = useState(false);

  const handleCopyDni = async () => {
    try {
      await navigator.clipboard.writeText(client.documentNumber);
      setCopiedDni(true);
      setTimeout(() => setCopiedDni(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <header className="client-header-card">
      <div className="client-header-top">
        <div className="client-header-identity">
          <span className="client-avatar-lg" aria-hidden="true">
            {initials}
          </span>

          <div className="client-identity-body">
            <div className="client-identity-tags">
              <span className="client-dni-badge">
                DNI: <strong>{client.documentNumber}</strong>
              </span>
              <button
                type="button"
                className="btn-ghost-sm"
                aria-label="Copiar DNI"
                onClick={handleCopyDni}
              >
                <Icon name={copiedDni ? 'check' : 'copy'} width={13} height={13} />
                <span>{copiedDni ? 'Copiado' : 'Copiar'}</span>
              </button>
              <span className="client-status-badge">
                {displayOrEmpty(client.clientStatus)}
              </span>
            </div>

            <h1 className="client-full-name">{client.fullName}</h1>
          </div>
        </div>

        <div className="client-header-actions">
          <button
            type="button"
            className="btn-corporate-outline"
            onClick={onNewSearch}
          >
            <Icon name="search" width={16} height={16} />
            <span>Nueva búsqueda</span>
          </button>
        </div>
      </div>

      <dl className="client-header-meta">
        <div className="client-meta-item">
          <dt>
            <Icon name="building" width={15} height={15} />
            <span>Cartera</span>
          </dt>
          <dd>{displayOrEmpty(client.portfolio)}</dd>
        </div>

        <div className="client-meta-item">
          <dt>
            <Icon name="user" width={15} height={15} />
            <span>Asesor asignado</span>
          </dt>
          <dd>{displayOrEmpty(client.assignedAdvisorName)}</dd>
        </div>

        <div className="client-meta-item">
          <dt>
            <Icon name="history" width={15} height={15} />
            <span>Última gestión</span>
          </dt>
          <dd>{formatDatePE(client.lastInteractionDate)}</dd>
        </div>
      </dl>
    </header>
  );
}
