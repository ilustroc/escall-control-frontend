import { request, ApiResponse } from './httpClient';
import { Advisor } from '../../types';

export interface AdvisorPerformanceRow {
  advisor: Advisor;
  assignedCustomers: number;
  managedCustomers: number;
  unmanagedCustomers: number;
  totalInteractions: number;
  intensity: number;
  cd: number;
  ci: number;
  il: number;
  nc: number;
  contactability: number;
  pdpCount: number;
  pdpAmount: number;
  paymentAmount: number;
}

export interface AdvisorFilterParams {
  period?: string;
  portfolioId?: string;
  advisorId?: string;
  search?: string;
}

export const advisorsApi = {
  /**
   * Obtiene la tabla de métricas y rendimiento por asesor.
   * Si el usuario autenticado tiene rol asesor, la API únicamente retorna su fila.
   */
  async getPerformance(params: AdvisorFilterParams = {}): Promise<AdvisorPerformanceRow[]> {
    const query = new URLSearchParams();

    if (params.period && params.period !== 'todos') {
      query.append('period', params.period);
    }
    if (params.portfolioId && params.portfolioId !== 'todos') {
      query.append('portfolio_id', params.portfolioId);
    }
    if (params.advisorId && params.advisorId !== 'todos') {
      query.append('advisor_id', params.advisorId);
    }
    if (params.search) {
      query.append('search', params.search);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await request<ApiResponse<AdvisorPerformanceRow[]>>(`/advisors/performance${queryString}`);
    return response.data;
  },
};
