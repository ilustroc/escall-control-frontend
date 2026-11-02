import { request, ApiResponse } from './httpClient';
import { API_BASE_URL } from './config';

export interface ReportPreviewResponse {
  type: string;
  data: any[];
}

export interface ReportFilterParams {
  type: string;
  period?: string;
  portfolio_id?: string;
  portfolioId?: string;
  advisor_id?: string;
  advisorId?: string;
  from?: string;
  to?: string;
}

export const reportsApi = {
  /**
   * Vista previa de datos del reporte según tipo y filtros
   */
  async getPreview(params: ReportFilterParams): Promise<ReportPreviewResponse> {
    const query = new URLSearchParams();
    query.append('type', params.type);

    const pId = params.portfolio_id || params.portfolioId;
    const aId = params.advisor_id || params.advisorId;

    if (params.period && params.period !== 'todos') query.append('period', params.period);
    if (pId && pId !== 'todos') query.append('portfolio_id', pId);
    if (aId && aId !== 'todos') query.append('advisor_id', aId);
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);

    return await request<ReportPreviewResponse>(`/reports/preview?${query.toString()}`);
  },

  /**
   * URL directa para la exportación de reporte CSV
   */
  getExportUrl(params: ReportFilterParams): string {
    const query = new URLSearchParams();
    query.append('type', params.type);

    const pId = params.portfolio_id || params.portfolioId;
    const aId = params.advisor_id || params.advisorId;

    if (params.period && params.period !== 'todos') query.append('period', params.period);
    if (pId && pId !== 'todos') query.append('portfolio_id', pId);
    if (aId && aId !== 'todos') query.append('advisor_id', aId);
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);

    return `${API_BASE_URL}/reports/export?${query.toString()}`;
  },
};
