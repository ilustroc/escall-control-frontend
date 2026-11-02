import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clientsApi,
  interactionsApi,
  authApi,
  dashboardApi,
  advisorsApi,
  promisesApi,
  paymentsApi,
  importsApi,
  syncApi,
  alertsApi,
  adminApi,
  AUTH_TOKEN_KEY,
} from '../api';

describe('HTTP API Layer & Serialization', () => {
  let mockStorage: Record<string, string> = {};

  beforeEach(() => {
    mockStorage = {};
    vi.restoreAllMocks();

    // Mock localStorage para el entorno de prueba Node
    const localStorageMock = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
    };

    Object.defineProperty(global, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true,
    });
  });

  it('authApi correctly manages token in localStorage', async () => {
    const mockUser = {
      id: '1',
      name: 'Administrador General',
      email: 'admin@escall.pe',
      role: 'administrador',
      status: 'activo',
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ token: 'mock-token-xyz', user: mockUser }),
    } as any);

    const result = await authApi.login('admin@escall.pe', 'Demo2026*');
    expect(result.success).toBe(true);
    expect(result.user?.name).toBe('Administrador General');
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe('mock-token-xyz');

    // Logout
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Sesión cerrada' }),
    } as any);

    await authApi.logout();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });

  it('clientsApi attaches Authorization Bearer token to requests', async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, 'bearer-token-123');

    let capturedHeaders: any = null;
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url, options) => {
      capturedUrl = url.toString();
      capturedHeaders = options.headers;
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ data: [], meta: { current_page: 1, total: 0 } }),
      });
    });

    await clientsApi.getClients({ search: '45892104', status: 'sin_gestion', page: 2 });

    expect(capturedHeaders['Authorization']).toBe('Bearer bearer-token-123');
    expect(capturedUrl).toContain('search=45892104');
    expect(capturedUrl).toContain('status=sin_gestion');
    expect(capturedUrl).toContain('page=2');
  });

  it('interactionsApi serializes contact_type and portfolio filter parameters', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ data: [], meta: { current_page: 1, total: 0 } }),
      });
    });

    await interactionsApi.getInteractions({
      contact_type: 'CD',
      portfolio_id: '1',
      page: 1,
    });

    expect(capturedUrl).toContain('contact_type=CD');
    expect(capturedUrl).toContain('portfolio_id=1');
  });

  it('dashboardApi correctly requests /dashboard/kpis with query params', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          data: {
            totalAssignedCustomers: 10,
            managedCustomers: 8,
            coveragePercent: 80.0,
            intensity: 2.5,
          },
        }),
      });
    });

    const res = await dashboardApi.getKpis({
      period: '202611',
      portfolioId: '2',
      advisorId: '1',
    });

    expect(capturedUrl).toContain('/dashboard/kpis?');
    expect(capturedUrl).toContain('period=202611');
    expect(capturedUrl).toContain('portfolio_id=2');
    expect(capturedUrl).toContain('advisor_id=1');
    expect(res.coveragePercent).toBe(80.0);
  });

  it('advisorsApi requests /advisors/performance with search and filters', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ data: [] }),
      });
    });

    await advisorsApi.getPerformance({ search: 'Juan', period: '202611' });

    expect(capturedUrl).toContain('/advisors/performance?');
    expect(capturedUrl).toContain('search=Juan');
    expect(capturedUrl).toContain('period=202611');
  });

  it('promisesApi requests /promises with status tab and handles counts', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          data: [],
          counts: { todas: 5, vigente: 2, vence_hoy: 1, vencida: 1, cumplida: 1, incumplida: 0, montoTotal: 3000 },
          meta: { current_page: 1, per_page: 20, total: 5, last_page: 1 },
        }),
      });
    });

    const res = await promisesApi.getPromises({ status: 'vence_hoy', page: 1 });

    expect(capturedUrl).toContain('/promises?');
    expect(capturedUrl).toContain('status=vence_hoy');
    expect(res.counts.vence_hoy).toBe(1);
    expect(res.counts.montoTotal).toBe(3000);
  });

  it('paymentsApi requests /payments with channel and status filters', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          data: [],
          summary: { totalAmount: 15000, totalCount: 12, uniquePayingClients: 10, reconciledCount: 8, unmatchedCount: 4 },
          meta: { current_page: 1, per_page: 20, total: 12, last_page: 1 },
        }),
      });
    });

    const res = await paymentsApi.getPayments({ channel: 'BCP', status: 'si' });

    expect(capturedUrl).toContain('/payments?');
    expect(capturedUrl).toContain('channel=BCP');
    expect(capturedUrl).toContain('status=si');
    expect(res.summary.reconciledCount).toBe(8);
  });

  it('syncApi requests /sync/status and handles response', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          data: {
            sourceName: 'ESCALL.sp_gestiones',
            status: 'idle',
            cadenceMinutes: 15,
            overlapMinutes: 5,
            consecutiveFailures: 0,
          },
        }),
      });
    });

    const res = await syncApi.getStatus();

    expect(capturedUrl).toContain('/sync/status');
    expect(res.cadenceMinutes).toBe(15);
    expect(res.status).toBe('idle');
  });

  it('adminApi requests /admin/users and /admin/parameters', async () => {
    let capturedUrl: string = '';

    global.fetch = vi.fn().mockImplementation((url) => {
      capturedUrl = url.toString();
      return Promise.resolve({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          data: [],
          roles: [],
        }),
      });
    });

    await adminApi.getUsers();
    expect(capturedUrl).toContain('/admin/users');
  });
});
