import { request, ApiResponse } from './httpClient';
import { OperationalAlert } from '../../types';

export const alertsApi = {
  /**
   * Obtiene la lista de alertas operativas activas y archivadas
   */
  async getAlerts(params: { category?: string; severity?: string } = {}): Promise<OperationalAlert[]> {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'todas') query.append('category', params.category);
    if (params.severity && params.severity !== 'todas') query.append('severity', params.severity);

    const qs = query.toString();
    const res = await request<ApiResponse<OperationalAlert[]>>(`/alerts${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  /**
   * Marca una alerta como atendida / leída
   */
  async acknowledgeAlert(id: string | number): Promise<ApiResponse<any>> {
    return await request<ApiResponse<any>>(`/alerts/${id}/ack`, {
      method: 'POST',
    });
  },
};
