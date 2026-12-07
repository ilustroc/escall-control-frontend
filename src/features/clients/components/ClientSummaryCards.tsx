import { Icon } from '../../../components/Icon';
import type { IconName } from '../../../components/Icon';
import { formatMoneyOrEmpty } from '../services/clientsService';
import type { Client } from '../types/client.types';

export interface ClientSummaryCardsProps {
  client: Client;
}

interface SummaryCardItem {
  id: string;
  label: string;
  value: string;
  helper: string;
  icon: IconName;
  tone: 'blue' | 'sky' | 'violet' | 'teal';
}

export function ClientSummaryCards({ client }: ClientSummaryCardsProps) {
  const totalDebtText = formatMoneyOrEmpty(
    client.reportedTotalDebt,
    client.reportedCurrency
  );

  // Saldo pendiente solo se muestra si la fuente provee ese campo de forma explícita
  const pendingBalanceText = formatMoneyOrEmpty(
    client.reportedPendingBalance,
    client.reportedCurrency
  );

  const operationsCountText = String(client.operations.length);

  const promisesCountText =
    client.promises.length > 0 ? String(client.promises.length) : 'Sin información';

  const items: SummaryCardItem[] = [
    {
      id: 'total-debt',
      label: 'Deuda total',
      value: totalDebtText,
      helper:
        client.reportedTotalDebt !== null
          ? 'Valor referencial reportado'
          : 'Pendiente de definición en fuente',
      icon: 'wallet',
      tone: 'blue',
    },
    {
      id: 'pending-balance',
      label: 'Saldo pendiente',
      value: pendingBalanceText,
      helper:
        client.reportedPendingBalance !== null
          ? 'Campo explícito de fuente'
          : 'No se asume igualdad con deuda total',
      icon: 'creditCard',
      tone: 'sky',
    },
    {
      id: 'operations-count',
      label: 'Cantidad de operaciones',
      value: operationsCountText,
      helper:
        client.operations.length === 1
          ? 'Operación asociada al DNI'
          : 'Operaciones asociadas al DNI',
      icon: 'layers',
      tone: 'violet',
    },
    {
      id: 'active-promises',
      label: 'Promesas registradas',
      value: promisesCountText,
      helper:
        client.promises.length > 0
          ? 'Según registros disponibles'
          : 'Sin promesas registradas',
      icon: 'calendar',
      tone: 'teal',
    },
  ];

  return (
    <section
      className="client-summary-grid"
      aria-label="Resumen financiero y operativo del cliente"
    >
      {items.map((item) => (
        <article
          key={item.id}
          className={`client-summary-card client-summary-card--${item.tone}`}
        >
          <div className="client-summary-top">
            <span className="client-summary-label">{item.label}</span>
            <span className="client-summary-icon" aria-hidden="true">
              <Icon name={item.icon} width={18} height={18} />
            </span>
          </div>
          <strong
            className={`client-summary-value ${item.value === 'Sin información' ? 'is-empty-value' : ''}`}
          >
            {item.value}
          </strong>
          <span className="client-summary-helper">{item.helper}</span>
        </article>
      ))}
    </section>
  );
}
