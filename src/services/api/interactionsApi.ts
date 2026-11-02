import { request, ApiResponse } from './httpClient';
import { Interaction } from '../../types';

export interface InteractionQueryParams {
  search?: string;
  portfolio_id?: string;
  portfolioId?: string;
  advisor_id?: string;
  advisorId?: string;
  contact_type?: string;
  contactType?: string;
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

    const pId = params.portfolio_id || params.portfolioId;
    const aId = params.advisor_id || params.advisorId;
    const cType = params.contact_type || params.contactType;

    if (params.search) query.append('search', params.search);
    if (pId && pId !== 'todas' && pId !== 'todos') query.append('portfolio_id', pId);
    if (aId && aId !== 'todos') query.append('advisor_id', aId);
    if (cType && cType !== 'todos') query.append('contact_type', cType);
    if (params.from && params.from !== 'todos') query.append('from', params.from);
    if (params.to && params.to !== 'todos') query.append('to', params.to);
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());

    const qs = query.toString();
    const endpoint = `/interactions${qs ? `?${qs}` : ''}`;

    return await request<ApiResponse<Interaction[]>>(endpoint);
  },
};
