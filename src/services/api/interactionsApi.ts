import { request, ApiResponse } from './httpClient';
import { Interaction } from '../../types';

export interface InteractionQueryParams {
  search?: string;
  portfolio_id?: string;
  advisor_id?: string;
  contact_type?: string;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export const interactionsApi = {
  /**
   * Obtiene listado paginado de gestiones (interacciones) consolidadas del CRM.
   */
  async getInteractions(params: InteractionQueryParams = {}): Promise<ApiResponse<Interaction[]>> {
    const query = new URLSearchParams();

    if (params.search) query.append('search', params.search);
    if (params.portfolio_id && params.portfolio_id !== 'todas') query.append('portfolio_id', params.portfolio_id);
    if (params.advisor_id && params.advisor_id !== 'todos') query.append('advisor_id', params.advisor_id);
    if (params.contact_type && params.contact_type !== 'todos') query.append('contact_type', params.contact_type);
    if (params.from && params.from !== 'todos') query.append('from', params.from);
    if (params.to && params.to !== 'todos') query.append('to', params.to);
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());

    const qs = query.toString();
    const endpoint = `/interactions${qs ? `?${qs}` : ''}`;

    return await request<ApiResponse<Interaction[]>>(endpoint);
  },
};
