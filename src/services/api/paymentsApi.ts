import { request, ApiResponse } from './httpClient';
import { Payment } from '../../types';

export interface PaymentSummary {
  totalAmount: number;
  totalCount: number;
  uniquePayingClients: number;
  reconciledCount: number;
  unmatchedCount: number;
}

export interface PaymentsResponse {
  data: Payment[];
  summary: PaymentSummary;
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface PaymentFilterParams {
  portfolio_id?: string;
  portfolioId?: string;
  advisor_id?: string;
  advisorId?: string;
  channel?: string;
  status?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export const paymentsApi = {
  /**
   * Obtiene la lista paginada de pagos y recaudación bancaria desde el backend
   */
  async getPayments(params: PaymentFilterParams = {}): Promise<PaymentsResponse> {
    const query = new URLSearchParams();

    const pId = params.portfolio_id || params.portfolioId;
    const aId = params.advisor_id || params.advisorId;

    if (pId && pId !== 'todas' && pId !== 'todos') query.append('portfolio_id', pId);
    if (aId && aId !== 'todos') query.append('advisor_id', aId);
    if (params.channel && params.channel !== 'todos') query.append('channel', params.channel);
    if (params.status && params.status !== 'todos') query.append('status', params.status);
    if (params.from && params.from !== 'todos') query.append('from', params.from);
    if (params.to && params.to !== 'todos') query.append('to', params.to);
    if (params.search) query.append('search', params.search);
    if (params.page) query.append('page', params.page.toString());
    if (params.per_page) query.append('per_page', params.per_page.toString());

    const qs = query.toString();
    return await request<PaymentsResponse>(`/payments${qs ? `?${qs}` : ''}`);
  },

  /**
   * Obtiene el detalle de un pago específico
   */
  async getPayment(id: string | number): Promise<ApiResponse<any>> {
    return await request<ApiResponse<any>>(`/payments/${id}`);
  },

  /**
   * Concilia un pago contra una promesa de pago
   */
  async reconcilePayment(paymentId: string | number, paymentPromiseId: string | number, notes?: string): Promise<ApiResponse<any>> {
    return await request<ApiResponse<any>>('/payments/reconcile', {
      method: 'POST',
      body: JSON.stringify({
        payment_id: paymentId,
        payment_promise_id: paymentPromiseId,
        notes,
      }),
    });
  },
};
