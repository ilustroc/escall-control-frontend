import { request, ApiResponse } from './httpClient';
import { API_BASE_URL, AUTH_TOKEN_KEY } from './config';

export interface ImportBatchResponse {
  id: string;
  fileName: string;
  fileType: string;
  period: string;
  totalRows: number;
  validRows: number;
  observedRows: number;
  status: string;
  importedAt?: string;
  importedBy?: string;
  errorMessage?: string;
}

export interface ObservationItem {
  id: number;
  rowNumber: number;
  columnName?: string;
  receivedValue?: string;
  severity: 'warning' | 'error' | 'info';
  issueMessage: string;
}

export interface ImportsListResponse {
  data: ImportBatchResponse[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ObservationsListResponse {
  data: ObservationItem[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export const importsApi = {
  /**
   * Importa lote de asignaciones
   */
  async importAssignments(params: { file?: File; content?: string; period: string; portfolio?: string; fileName?: string }): Promise<ApiResponse<ImportBatchResponse>> {
    let body: any;
    let headers: Record<string, string> = {};

    if (params.file) {
      const formData = new FormData();
      formData.append('file', params.file);
      formData.append('period', params.period);
      if (params.portfolio) formData.append('portfolio', params.portfolio);
      body = formData;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify({
        content: params.content,
        period: params.period,
        portfolio: params.portfolio,
        file_name: params.fileName,
      });
    }

    return await request<ApiResponse<ImportBatchResponse>>('/imports/assignments', {
      method: 'POST',
      body,
      headers,
    });
  },

  /**
   * Importa lote de pagos
   */
  async importPayments(params: { file?: File; content?: string; period: string; fileName?: string }): Promise<ApiResponse<ImportBatchResponse>> {
    let body: any;
    let headers: Record<string, string> = {};

    if (params.file) {
      const formData = new FormData();
      formData.append('file', params.file);
      formData.append('period', params.period);
      body = formData;
    } else {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify({
        content: params.content,
        period: params.period,
        file_name: params.fileName,
      });
    }

    return await request<ApiResponse<ImportBatchResponse>>('/imports/payments', {
      method: 'POST',
      body,
      headers,
    });
  },

  /**
   * Historial de lotes
   */
  async getImports(params: { file_type?: string; status?: string; page?: number } = {}): Promise<ImportsListResponse> {
    const query = new URLSearchParams();
    if (params.file_type && params.file_type !== 'todos') query.append('file_type', params.file_type);
    if (params.status && params.status !== 'todos') query.append('status', params.status);
    if (params.page) query.append('page', params.page.toString());

    const qs = query.toString();
    return await request<ImportsListResponse>(`/imports${qs ? `?${qs}` : ''}`);
  },

  /**
   * Detalle de un lote
   */
  async getImport(id: string | number): Promise<ApiResponse<ImportBatchResponse>> {
    return await request<ApiResponse<ImportBatchResponse>>(`/imports/${id}`);
  },

  /**
   * Observaciones de un lote
   */
  async getObservations(id: string | number, params: { severity?: string; page?: number } = {}): Promise<ObservationsListResponse> {
    const query = new URLSearchParams();
    if (params.severity && params.severity !== 'todos') query.append('severity', params.severity);
    if (params.page) query.append('page', params.page.toString());

    const qs = query.toString();
    return await request<ObservationsListResponse>(`/imports/${id}/observations${qs ? `?${qs}` : ''}`);
  },

  /**
   * URL de descarga de observaciones CSV
   */
  getObservationsExportUrl(id: string | number): string {
    return `${API_BASE_URL}/imports/${id}/observations/export`;
  },
};
