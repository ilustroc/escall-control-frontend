import { request, ApiResponse } from './httpClient';
import { DashboardMetrics } from '../metrics';

export interface HourlyEvolutionItem {
  hora: string;
  gestiones: number;
  contactoDirecto: number;
}

export interface DailyEvolutionItem {
  dia: string;
  date: string;
  gestiones: number;
  contactoDirecto: number;
  promesas: number;
}

export interface PortfolioComparisonItem {
  id: number;
  name: string;
  fullName: string;
  asignados: number;
  gestionados: number;
  promesas: number;
  cobertura: number;
}

export interface DashboardApiResponse {
  totalAssignedCustomers: number;
  totalAssignedAccounts: number;
  totalDebtAssigned: number;
  managedCustomers: number;
  unmanagedCustomers: number;
  totalInteractions: number;
  coveragePercent: number;
  intensity: number;
  contactabilityPercent: number;
  cdCount: number;
  ciCount: number;
  ilCount: number;
  ncCount: number;
  cdPercent: number;
  ciPercent: number;
  ilPercent: number;
  ncPercent: number;
  pdpCount: number;
  pdpTotalAmount: number;
  pdpCompliedCount: number;
  pdpCompliedAmount: number;
  pdpComplianceRate: number;
  customersWithPayment: number;
  totalPaidAmount: number;
  reconciledPaymentsCount: number;
  reconciledPaymentsAmount: number;
  hourlyEvolution: HourlyEvolutionItem[];
  dailyEvolution: DailyEvolutionItem[];
  portfolioComparison: PortfolioComparisonItem[];
}

export interface DashboardFilterParams {
  period?: string;
  portfolioId?: string;
  advisorId?: string;
  from?: string;
  to?: string;
}

export const dashboardApi = {
  /**
   * Obtiene los indicadores calculados del Dashboard desde MySQL/Laravel
   */
  async getKpis(params: DashboardFilterParams = {}): Promise<DashboardApiResponse> {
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
    if (params.from) {
      query.append('from', params.from);
    }
    if (params.to) {
      query.append('to', params.to);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await request<ApiResponse<DashboardApiResponse>>(`/dashboard/kpis${queryString}`);
    return response.data;
  },
};
