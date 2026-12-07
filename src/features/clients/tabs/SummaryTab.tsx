import { Icon } from '../../../components/Icon';
import { displayOrEmpty } from '../services/clientsService';
import type { Client } from '../types/client.types';

export interface SummaryTabProps {
  client: Client;
}

export function SummaryTab({ client }: SummaryTabProps) {
  const primaryPhone = client.phones[0] ?? null;
  const primaryOperation = client.operations[0] ?? null;

  return (
    <div className="tab-panel-grid tab-panel-grid--2col">
      <section className="detail-section-card" aria-labelledby="summary-personal-title">
        <header className="detail-section-header">
          <Icon name="user" width={18} height={18} />
          <h2 id="summary-personal-title">Información personal y ubicación</h2>
        </header>

        <dl className="detail-dl">
          <div className="detail-dl-row">
            <dt>DNI / Documento</dt>
            <dd className="mono-code">{displayOrEmpty(client.documentNumber)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Nombres y apellidos</dt>
            <dd>{displayOrEmpty(client.fullName)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Departamento</dt>
            <dd>{displayOrEmpty(client.department)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Provincia</dt>
            <dd>{displayOrEmpty(client.province)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Distrito</dt>
            <dd>{displayOrEmpty(client.district)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Dirección</dt>
            <dd>{displayOrEmpty(client.address)}</dd>
          </div>
        </dl>
      </section>

      <section className="detail-section-card" aria-labelledby="summary-portfolio-title">
        <header className="detail-section-header">
          <Icon name="building" width={18} height={18} />
          <h2 id="summary-portfolio-title">Información de cartera</h2>
        </header>

        <dl className="detail-dl">
          <div className="detail-dl-row">
            <dt>Cartera</dt>
            <dd>{displayOrEmpty(client.portfolio)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Entidad de origen</dt>
            <dd>{displayOrEmpty(client.entity)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Cosecha referencial</dt>
            <dd>{displayOrEmpty(primaryOperation?.vintage)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Situación judicial</dt>
            <dd>{displayOrEmpty(client.clientStatus)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Asesor asignado</dt>
            <dd>{displayOrEmpty(client.assignedAdvisorName)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Operaciones asociadas</dt>
            <dd>{client.operations.length}</dd>
          </div>
        </dl>
      </section>

      <section className="detail-section-card" aria-labelledby="summary-contact-title">
        <header className="detail-section-header">
          <Icon name="phone" width={18} height={18} />
          <h2 id="summary-contact-title">Datos de contacto</h2>
        </header>

        <dl className="detail-dl">
          <div className="detail-dl-row">
            <dt>Teléfono principal registrado</dt>
            <dd className="mono-code">{displayOrEmpty(primaryPhone?.number)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Teléfonos registrados</dt>
            <dd>{client.phones.length > 0 ? client.phones.length : 'Sin información'}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Correo electrónico</dt>
            <dd>{displayOrEmpty(client.email)}</dd>
          </div>
        </dl>
      </section>

      <section className="detail-section-card" aria-labelledby="summary-last-interaction-title">
        <header className="detail-section-header">
          <Icon name="history" width={18} height={18} />
          <h2 id="summary-last-interaction-title">Última gestión registrada</h2>
        </header>

        <dl className="detail-dl">
          <div className="detail-dl-row">
            <dt>Fecha y hora</dt>
            <dd>{displayOrEmpty(client.lastInteractionDate)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Resumen</dt>
            <dd>{displayOrEmpty(client.lastInteractionSummary)}</dd>
          </div>
          <div className="detail-dl-row">
            <dt>Total de gestiones en historial</dt>
            <dd>{client.interactions.length}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
