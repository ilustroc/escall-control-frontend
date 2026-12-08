import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../../../components/Icon';
import { useAppRouter } from '../../../router/RouterContext';
import type { Session } from '../../auth/demoAuth';
import { isApiMode } from '../../../services/apiConfig';
import { NewInteractionModal } from '../../interactions/NewInteractionModal';
import { ClientHeader } from '../components/ClientHeader';
import { ClientSummaryCards } from '../components/ClientSummaryCards';
import { ClientTabs } from '../components/ClientTabs';
import type { ClientTabId, ClientTabItem } from '../components/ClientTabs';
import { clientsService } from '../services/clientsService';
import { DocumentsTab } from '../tabs/DocumentsTab';
import { InteractionsTab } from '../tabs/InteractionsTab';
import { OperationsTab } from '../tabs/OperationsTab';
import { PaymentsTab } from '../tabs/PaymentsTab';
import { PhonesTab } from '../tabs/PhonesTab';
import { PromisesTab } from '../tabs/PromisesTab';
import { SummaryTab } from '../tabs/SummaryTab';
import type { ClientDetailResult } from '../types/client.types';

export interface ClientDetailPageProps {
  clientId: string;
  session: Session;
}

export function ClientDetailPage({ clientId, session }: ClientDetailPageProps) {
  const { navigate, setDetailTitle } = useAppRouter();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<ClientDetailResult | null>(null);
  const [activeTab, setActiveTab] = useState<ClientTabId>('resumen');
  const [showNewInteraction, setShowNewInteraction] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadClient() {
      setLoading(true);
      setActiveTab('resumen');
      const response = await clientsService.getClientById(clientId, {
        role: session.role,
        advisorId: session.advisorId,
      });

      if (cancelled) return;
      setResult(response);
      setLoading(false);

      if (response.status === 'found') {
        setDetailTitle(response.client.fullName);
      } else {
        setDetailTitle('Ficha no disponible');
      }
    }

    void loadClient();
    return () => {
      cancelled = true;
    };
  }, [clientId, session.role, session.advisorId, setDetailTitle, reloadTick]);

  const tabs: ClientTabItem[] = useMemo(() => {
    if (!result || result.status !== 'found') return [];
    const c = result.client;
    return [
      { id: 'resumen', label: 'Resumen', icon: 'user' },
      {
        id: 'operaciones',
        label: 'Operaciones',
        icon: 'layers',
        count: c.operations.length,
      },
      {
        id: 'telefonos',
        label: 'Teléfonos',
        icon: 'phone',
        count: c.phones.length,
      },
      {
        id: 'gestiones',
        label: 'Gestiones',
        icon: 'clipboardList',
        count: c.interactions.length,
      },
      {
        id: 'promesas',
        label: 'Promesas de pago',
        icon: 'calendar',
        count: c.promises.length,
      },
      {
        id: 'pagos',
        label: 'Pagos',
        icon: 'creditCard',
        count: c.payments.length,
      },
      {
        id: 'documentos',
        label: 'Documentos',
        icon: 'fileText',
        count: c.documents.length,
      },
    ];
  }, [result]);

  if (loading) {
    return (
      <div className="clients-state-card" role="status" aria-live="polite">
        <Icon name="spinner" width={28} height={28} className="spin-icon state-icon-primary" />
        <h2>Cargando ficha integral del cliente…</h2>
        <p>Obteniendo información de operaciones, contactos e historial.</p>
      </div>
    );
  }

  if (!result || result.status !== 'found') {
    const isForbidden = result?.status === 'forbidden';
    return (
      <section className="clients-state-card" role="alert">
        <span
          className={`clients-state-icon ${isForbidden ? 'clients-state-icon--warning' : 'clients-state-icon--muted'}`}
          aria-hidden="true"
        >
          <Icon name={isForbidden ? 'shield' : 'alertCircle'} width={28} height={28} />
        </span>
        <h1>
          {isForbidden
            ? 'Acceso restringido por cartera asignada'
            : 'Cliente no encontrado'}
        </h1>
        <p>{result?.message}</p>
        <button
          type="button"
          className="btn-corporate-outline"
          onClick={() => navigate('/clientes')}
        >
          <Icon name="arrowLeft" width={16} height={16} />
          <span>Volver a consulta de clientes</span>
        </button>
      </section>
    );
  }

  const { client } = result;

  return (
    <div className="client-detail-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <ClientHeader
            client={client}
            onNewSearch={() => navigate('/clientes')}
          />
        </div>
        {isApiMode() && (
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 8 }}
            onClick={() => setShowNewInteraction(true)}
          >
            <Icon name="plus" width={16} height={16} />
            <span>Nueva gestión</span>
          </button>
        )}
      </div>

      <ClientSummaryCards client={client} />

      <section className="client-tabs-shell" aria-label="Detalle integral 360° del cliente">
        <ClientTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <div
          id={`client-tabpanel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`client-tab-${activeTab}`}
          className="client-tabpanel"
          tabIndex={0}
        >
          {activeTab === 'resumen' && <SummaryTab client={client} />}
          {activeTab === 'operaciones' && (
            <OperationsTab operations={client.operations} />
          )}
          {activeTab === 'telefonos' && <PhonesTab phones={client.phones} />}
          {activeTab === 'gestiones' && (
            <InteractionsTab
              interactions={client.interactions}
              onNewInteraction={isApiMode() ? () => setShowNewInteraction(true) : undefined}
            />
          )}
          {activeTab === 'promesas' && (
            <PromisesTab promises={client.promises} />
          )}
          {activeTab === 'pagos' && <PaymentsTab payments={client.payments} />}
          {activeTab === 'documentos' && (
            <DocumentsTab
              documents={client.documents}
              clientName={client.fullName}
            />
          )}
        </div>
      </section>

      {showNewInteraction && (
        <NewInteractionModal
          session={session}
          preselectedClient={client}
          onClose={() => setShowNewInteraction(false)}
          onCreated={() => setReloadTick((t) => t + 1)}
        />
      )}
    </div>
  );
}
