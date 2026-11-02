import { request, ApiResponse } from './httpClient';
import { Customer } from '../../types';

export interface ClientQueryParams {
  search?: string;
  portfolio_id?: string;
  status?: string;
  advisor_id?: string;
  period?: string;
  page?: number;
  per_page?: number;
}

export const clientsApi = {
  /**
   * Obtiene listado paginado de clientes con filtros aplicados en servidor.
   */
  async getClients(params: ClientQueryParams = {}): Promise<ApiResponse<Customer[]>> {
    const query = new URLSearchParams();

    if (params.search) query.append('search', params.search);
    if (params.portfolio_id && params.portfolio_id !== 'todas') query.append('portfolio_id', params.portfolio_id);
    if (params.status && params.status !== 'todos') query.append('status', params.status);
    if (params.advisor_id && params.advisor_id !== 'todos') query.append('advisor_id', params.advisor_id);
    if (params.period && params.period !== 'todos') query.append('period', params.period);
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());

    const qs = query.toString();
    const endpoint = `/clients${qs ? `?${qs}` : ''}`;

    return await request<ApiResponse<Customer[]>>(endpoint);
  },

  /**
   * Obtiene la Ficha 360° completa de un cliente por su ID.
   * Lanza ApiError con status 403 si un asesor intenta consultar un cliente ajeno.
   */
  async getClientById(id: string | number): Promise<Customer> {
    const res = await request<{ data: Customer }>(`/clients/${id}`);
    return res.data;
  },
};
