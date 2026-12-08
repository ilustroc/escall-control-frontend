import { apiFetch, buildApiUrl, getAuthToken } from './apiConfig';

export type OfficialContactType =
  | 'CONTACTO EFECTIVO'
  | 'CONTACTO NO EFECTIVO'
  | 'NO CONTACTO';

export interface OfficialTypificationItem {
  id: number;
  code: string;
  name: string;
  description: string;
  label: string;
  contactType: OfficialContactType;
  weight: number;
  color: 'green' | 'orange' | 'red';
  isEffectiveContact: boolean;
  generatesPromise: boolean;
}

export interface OfficialTypificationGroup {
  code: string;
  name: OfficialContactType;
  color: 'green' | 'orange' | 'red';
  order: number;
  results: OfficialTypificationItem[];
}

export interface InteractionApiItem {
  id: string;
  clientId: string | null;
  documentNumber: string;
  clientName: string;
  portfolioId: string | null;
  portfolioName: string;
  portfolioCodeRaw: string | null;
  clientAccountId: string | null;
  accountNumber: string | null;
  phone: string | null;
  advisorId: string | null;
  advisorName: string;
  createdByUserId: string | null;
  createdByUserName: string | null;
  managedAt: string | null;
  date: string | null;
  time: string | null;
  channel: string;
  contactResultId: string | null;
  typificationCode: string | null;
  typificationDescription: string;
  typificationRaw: string | null;
  contactType: OfficialContactType | string;
  weight: number | null;
  color: 'green' | 'orange' | 'red';
  observation: string;
  nextCallAt: string | null;
  commitmentDate: string | null;
  commitmentAmount: number | null;
  sourceSystem: string;
  isDemo: boolean;
}

export interface InteractionListFilters {
  page?: number;
  per_page?: 15 | 25 | 50 | 100;
  search?: string;
  dni?: string;
  client_name?: string;
  account_number?: string;
  phone?: string;
  from?: string;
  to?: string;
  portfolio_id?: string;
  advisor_id?: string;
  typification_code?: string;
  contact_type?: string;
  source_system?: string;
}

export interface InteractionPaginatedResponse {
  data: InteractionApiItem[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface CreateInteractionPayload {
  client_id: number;
  portfolio_id: number;
  client_account_id?: number | null;
  phone?: string | null;
  channel: 'call' | 'whatsapp' | 'sms' | 'email' | 'presencial' | 'otro';
  managed_at?: string | null;
  typification_code: string;
  observation: string;
  next_call_at?: string | null;
  has_commitment?: boolean;
  commitment_date?: string | null;
  commitment_amount?: number | null;
  idempotency_key?: string;
}

function buildQueryParams(filters: InteractionListFilters): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== '' && v !== 'ALL') {
      params.set(k, String(v).trim());
    }
  });
  return params;
}

export const interactionsService = {
  async listInteractions(
    filters: InteractionListFilters
  ): Promise<InteractionPaginatedResponse> {
    const qs = buildQueryParams(filters).toString();
    return apiFetch<InteractionPaginatedResponse>(
      `/api/interactions${qs ? `?${qs}` : ''}`
    );
  },

  async createInteraction(
    payload: CreateInteractionPayload
  ): Promise<{ message: string; data: InteractionApiItem }> {
    return apiFetch<{ message: string; data: InteractionApiItem }>('/api/interactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async fetchOfficialTypifications(): Promise<OfficialTypificationGroup[]> {
    const res = await apiFetch<{ data: OfficialTypificationGroup[] }>(
      '/api/catalogs/tipificaciones?official=1'
    );
    return res.data ?? [];
  },

  async fetchPortfolios(): Promise<Array<{ id: string; code: string; name: string }>> {
    const res = await apiFetch<{ data: Array<{ id: string; code: string; name: string }> }>(
      '/api/catalogs/carteras'
    );
    return res.data ?? [];
  },

  async exportInteractionsCsv(filters: InteractionListFilters): Promise<void> {
    const qs = buildQueryParams(filters).toString();
    const url = buildApiUrl(`/api/interactions/export${qs ? `?${qs}` : ''}`);
    const token = getAuthToken();
    const headers: Record<string, string> = { Accept: 'text/csv' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const resp = await fetch(url, { headers });
    if (!resp.ok) {
      throw new Error(`No se pudo exportar CSV (HTTP ${resp.status}).`);
    }

    const blob = await resp.blob();
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = `escall_gestiones_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(dlUrl);
  },
};
