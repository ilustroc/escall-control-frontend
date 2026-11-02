import { request, ApiResponse } from './httpClient';

export interface SyncStatusData {
  sourceName: string;
  status: string;
  isDelayed: boolean;
  lastSuccessfulCursor?: string;
  lastRunAt?: string;
  nextRunAt?: string;
  consecutiveFailures: number;
  cadenceMinutes: number;
  overlapMinutes: number;
  isSimulated: boolean;
}

export interface SyncRunItem {
  id: string;
  trigger: string;
  status: string;
  sourceMinAt?: string;
  sourceMaxAt?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  fetchedCount: number;
  validCount: number;
  insertedCount: number;
  duplicateCount: number;
  observedCount: number;
  errorSummary?: string;
}

export interface SyncRunsResponse {
  data: SyncRunItem[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export const syncApi = {
  /**
   * Consulta el estado del cursor de sincronización automática
   */
  async getStatus(): Promise<SyncStatusData> {
    const res = await request<ApiResponse<SyncStatusData>>('/sync/status');
    return res.data;
  },

  /**
   * Obtiene el historial de ejecuciones de sincronización
   */
  async getRuns(params: { status?: string; page?: number; per_page?: number } = {}): Promise<SyncRunsResponse> {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'todos') query.append('status', params.status);
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());

    const qs = query.toString();
    return await request<SyncRunsResponse>(`/sync/runs${qs ? `?${qs}` : ''}`);
  },

  /**
   * Desencadena un reintento manual o ejecución de ventana de sincronización
   */
  async retry(params: { simulate?: boolean; start?: string; end?: string } = {}): Promise<ApiResponse<any>> {
    return await request<ApiResponse<any>>('/sync/retry', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
};
