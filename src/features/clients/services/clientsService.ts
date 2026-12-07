import { ApiError, apiFetch, isApiMode } from '../../../services/apiConfig';
import { DEMO_ADVISOR_PRIMARY_ID, MOCK_CLIENTS } from '../mocks/clients.mock';
import type {
  Client,
  ClientAccessContext,
  ClientDetailResult,
  ClientSearchItem,
  ClientSearchOptions,
} from '../types/client.types';

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function displayOrEmpty(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return 'Sin información';
  const str = String(value).trim();
  if (!str || str.toUpperCase() === 'NULL' || str === '1900-01-01') {
    return 'Sin información';
  }
  return str;
}

export function formatMoneyOrEmpty(
  amount: number | null | undefined,
  currency: string | null | undefined = 'PEN'
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Sin información';
  }
  const symbol = currency === 'USD' ? 'US$' : 'S/';
  return `${symbol} ${new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function canAccessClient(client: Client, access: ClientAccessContext): boolean {
  if (access.role !== 'Asesor') return true;
  const effectiveAdvisorId = access.advisorId || DEMO_ADVISOR_PRIMARY_ID;
  return client.assignedAdvisorId === effectiveAdvisorId;
}

function toSearchItem(client: Client): ClientSearchItem {
  return {
    id: client.id,
    documentNumber: client.documentNumber,
    fullName: client.fullName,
    portfolio: client.portfolio,
    operationsCount: client.operations.length,
    assignedAdvisorId: client.assignedAdvisorId,
    assignedAdvisorName: client.assignedAdvisorName,
    clientStatus: client.clientStatus,
  };
}

interface BackendClientListItem {
  id: string;
  documentNumber: string;
  fullName: string;
  portfolioName: string | null;
  accountsCount: number;
  assignedAdvisorId: string | null;
  assignedAdvisorName: string | null;
  managementStatus: string | null;
}

interface BackendClientDetail {
  id: string;
  documentNumber: string;
  fullName: string;
  phone: string | null;
  altPhone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  department: string | null;
  province?: string | null;
  district?: string | null;
  entity?: string | null;
  assignedAdvisorId: string | null;
  assignedAdvisorName: string | null;
  portfolioName: string | null;
  totalDebt: number | null;
  accounts: Array<{
    id: string;
    accountNumber: string;
    portfolioName: string | null;
    entity?: string | null;
    product?: string | null;
    subProduct?: string | null;
    vintage?: string | null;
    subVintage?: string | null;
    debtType?: string | null;
    judicialStatus?: string | null;
    capitalDebt: number | null;
    totalDebt: number | null;
    discountAmount?: number | null;
    pendingBalance?: number | null;
    paymentStatus?: string | null;
    status: string | null;
  }>;
  interactions: Array<{
    id: string;
    dateTime: string | null;
    advisorName: string | null;
    channel: string | null;
    contactType: string | null;
    typification: string | null;
    notes: string | null;
  }>;
  promises: Array<{
    id: string;
    promiseDate: string | null;
    amount: number | null;
    status: string | null;
    notes: string | null;
  }>;
  payments: Array<{
    id: string;
    paymentDate: string | null;
    amount: number | null;
    operationNumber: string | null;
    channel: string | null;
    reconciled: boolean;
  }>;
}

function mapBackendDetailToClient(d: BackendClientDetail): Client {
  const phones = [];
  if (d.phone) {
    phones.push({
      id: `${d.id}-ph1`,
      number: d.phone,
      type: 'Principal',
      status: 'Vigente',
      priority: '1',
      lastInteractionDate: d.interactions[0]?.dateTime?.slice(0, 10) ?? null,
      contactResult: d.interactions[0]?.typification ?? null,
    });
  }
  if (d.altPhone) {
    phones.push({
      id: `${d.id}-ph2`,
      number: d.altPhone,
      type: 'Alterno',
      status: 'Secundario',
      priority: '2',
      lastInteractionDate: null,
      contactResult: null,
    });
  }

  return {
    id: String(d.id),
    documentNumber: d.documentNumber,
    fullName: d.fullName,
    portfolio: d.portfolioName,
    entity: d.entity ?? d.accounts[0]?.entity ?? null,
    assignedAdvisorId: d.assignedAdvisorId ?? '',
    assignedAdvisorName: d.assignedAdvisorName,
    clientStatus: d.accounts[0]?.status ?? null,
    lastInteractionDate: d.interactions[0]?.dateTime
      ? d.interactions[0].dateTime.slice(0, 16).replace('T', ' ')
      : null,
    lastInteractionSummary: d.interactions[0]?.typification ?? null,
    department: d.department,
    province: d.province ?? d.city ?? null,
    district: d.district ?? null,
    address: d.address,
    email: d.email,
    reportedTotalDebt: d.totalDebt,
    reportedPendingBalance: d.accounts[0]?.pendingBalance ?? d.totalDebt,
    reportedCurrency: 'PEN',
    isDemoRecord: true,
    operations: d.accounts.map((acc) => ({
      id: String(acc.id),
      operationCode: acc.accountNumber,
      portfolio: acc.portfolioName,
      entity: acc.entity ?? null,
      vintage: acc.vintage ?? null,
      subVintage: acc.subVintage ?? null,
      purchaseDate: null,
      debtType: acc.debtType ?? null,
      judicialStatus: acc.judicialStatus ?? acc.status ?? null,
      product: acc.product ?? null,
      subProduct: acc.subProduct ?? null,
      writeOffYear: null,
      capitalRange: null,
      capitalDebt: acc.capitalDebt,
      totalDebt: acc.totalDebt,
      pendingBalance: acc.pendingBalance ?? null,
      discountAmount: acc.discountAmount ?? null,
      paymentStatusLabel: acc.paymentStatus ?? null,
      currency: 'PEN',
    })),
    phones,
    interactions: d.interactions.map((i) => ({
      id: String(i.id),
      date: i.dateTime ? i.dateTime.slice(0, 10) : null,
      time: i.dateTime ? i.dateTime.slice(11, 16) : null,
      advisorName: i.advisorName,
      phone: d.phone,
      operationCode: d.accounts[0]?.accountNumber ?? null,
      classification: i.contactType,
      result: i.typification,
      observation: i.notes,
    })),
    promises: d.promises.map((p) => ({
      id: String(p.id),
      operationCode: d.accounts[0]?.accountNumber ?? null,
      promiseDate: p.promiseDate,
      amount: p.amount,
      currency: 'PEN',
      status: p.status,
      observation: p.notes,
    })),
    payments: d.payments.map((pay) => ({
      id: String(pay.id),
      operationCode: pay.operationNumber ?? d.accounts[0]?.accountNumber ?? null,
      paymentDate: pay.paymentDate,
      amount: pay.amount,
      currency: 'PEN',
      channel: pay.channel,
      reference: pay.operationNumber,
      reconciliationStatus: pay.reconciled ? 'Conciliado' : 'Registrado',
    })),
    documents: [],
  };
}

export const clientsService = {
  async searchClients(
    rawQuery: string,
    access: ClientAccessContext,
    _options?: ClientSearchOptions
  ): Promise<ClientSearchItem[]> {
    const trimmed = rawQuery.trim();
    if (!trimmed) return [];

    if (isApiMode()) {
      const res = await apiFetch<{ data: BackendClientListItem[] }>(
        `/api/clients?search=${encodeURIComponent(trimmed)}&per_page=25&include_demo=1`
      );
      return (res.data ?? []).map((item) => ({
        id: String(item.id),
        documentNumber: item.documentNumber,
        fullName: item.fullName,
        portfolio: item.portfolioName,
        operationsCount: item.accountsCount ?? 0,
        assignedAdvisorId: item.assignedAdvisorId ?? '',
        assignedAdvisorName: item.assignedAdvisorName,
        clientStatus: item.managementStatus,
      }));
    }

    await new Promise((resolve) => setTimeout(resolve, 180));
    const normalizedQuery = normalizeSearchText(trimmed);
    const isNumericOnly = /^\d+$/.test(normalizedQuery);
    const tokens = normalizedQuery.split(' ').filter(Boolean);

    const accessibleClients = MOCK_CLIENTS.filter((client) =>
      canAccessClient(client, access)
    );

    const matched = accessibleClients.filter((client) => {
      if (isNumericOnly) {
        return client.documentNumber === normalizedQuery;
      }
      const normalizedFullName = normalizeSearchText(client.fullName);
      return tokens.every((token) => normalizedFullName.includes(token));
    });

    return matched.map(toSearchItem);
  },

  async getClientById(
    clientId: string,
    access: ClientAccessContext
  ): Promise<ClientDetailResult> {
    if (isApiMode()) {
      try {
        const res = await apiFetch<{ data: BackendClientDetail }>(
          `/api/clients/${encodeURIComponent(clientId)}`
        );
        return { status: 'found', client: mapBackendDetailToClient(res.data) };
      } catch (err) {
        if (err instanceof ApiError && err.status === 403) {
          return { status: 'forbidden', message: err.message };
        }
        return {
          status: 'not_found',
          message:
            err instanceof Error
              ? err.message
              : 'No se encontró el cliente solicitado.',
        };
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 150));

    const found = MOCK_CLIENTS.find((client) => client.id === clientId);
    if (!found) {
      return {
        status: 'not_found',
        message: 'No se encontró una ficha de cliente con el identificador solicitado.',
      };
    }

    if (!canAccessClient(found, access)) {
      return {
        status: 'forbidden',
        message:
          'Este cliente no pertenece a tu cartera asignada bajo el perfil Asesor.',
      };
    }

    return { status: 'found', client: found };
  },
};
