import { request, ApiResponse } from './httpClient';
import { PaymentPromise, PromiseStatus } from '../../types';

export interface PromiseCounts {
  todas: number;
  vigente: number;
  vence_hoy: number;
  vencida: number;
  cumplida: number;
  incumplida: number;
  montoTotal: number;
}

export interface PromisesResponse {
  data: PaymentPromise[];
  counts: PromiseCounts;
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface PromiseFilterParams {
  status?: PromiseStatus | 'todas';
  portfolioId?: string;
  advisorId?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export const promisesApi = {
  /**
   * Obtiene la lista de compromisos de pago con conciliación y contadores por estado
   */
  async getPromises(params: PromiseFilterParams = {}): Promise<PromisesResponse> {
    const query = new URLSearchParams();

    if (params.status && params.status !== 'todas') {
      query.append('status', params.status);
    }
    if (params.portfolioId && params.portfolioId !== 'todos') {
      query.append('portfolio_id', params.portfolioId);
    }
    if (params.advisorId && params.advisorId !== 'todos') {
      query.append('advisor_id', params.advisorId);
    }
    if (params.from) {
      query.append('from', params.from);
    }
    if (params.to) {
      query.append('to', params.to);
    }
    if (params.search) {
      query.append('search', params.search);
    }
    if (params.page) {
      query.append('page', params.page.toString());
    }
    if (params.per_page) {
      query.append('per_page', params.per_page.toString());
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await request<PromisesResponse>(`/promises${queryString}`);
    return response;
  },
};
