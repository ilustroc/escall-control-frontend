import { apiFetch, isDemoMode } from './apiConfig';
import type { OperationalAlert } from '../types/domain';

export interface AlertsSummaryResponse {
  total: number;
  active: number;
  acknowledged: number;
  critical: number;
  high: number;
  medium: number;
  info: number;
  source: 'demo-mock' | 'rest-api';
}

/**
 * Alerts API — Capa de servicios REST preparada para el backend Laravel.
 * Contratos propuestos:
 * - GET  /api/alerts
 * - GET  /api/alerts/{id}
 * - POST /api/alerts/{id}/ack
 * - GET  /api/alerts/summary
 */
export const ALERTS_ENDPOINTS = [
  { method: 'GET', path: '/api/alerts', status: 'Propuesto (Mock local activo)' },
  { method: 'GET', path: '/api/alerts/{id}', status: 'Propuesto (Mock local activo)' },
  { method: 'POST', path: '/api/alerts/{id}/ack', status: 'Propuesto (Mock local activo)' },
  { method: 'GET', path: '/api/alerts/summary', status: 'Propuesto (Mock local activo)' },
] as const;

export const alertsService = {
  async list(demoItems: OperationalAlert[]): Promise<OperationalAlert[]> {
    if (!isDemoMode()) {
      return apiFetch<OperationalAlert[]>('/api/alerts');
    }
    return demoItems;
  },

  async getById(
    id: string,
    demoItems: OperationalAlert[]
  ): Promise<OperationalAlert | null> {
    if (!isDemoMode()) {
      return apiFetch<OperationalAlert>(`/api/alerts/${encodeURIComponent(id)}`);
    }
    return demoItems.find((a) => a.id === id) ?? null;
  },

  async acknowledge(id: string, actorName: string): Promise<{ ok: boolean; id: string; actor: string }> {
    if (!isDemoMode()) {
      return apiFetch(`/api/alerts/${encodeURIComponent(id)}/ack`, {
        method: 'POST',
        body: JSON.stringify({ acknowledgedBy: actorName }),
      });
    }
    return { ok: true, id, actor: actorName };
  },

  async getSummary(demoItems: OperationalAlert[]): Promise<AlertsSummaryResponse> {
    if (!isDemoMode()) {
      return apiFetch<AlertsSummaryResponse>('/api/alerts/summary');
    }
    return {
      total: demoItems.length,
      active: demoItems.filter((a) => a.status === 'Activa').length,
      acknowledged: demoItems.filter((a) => a.status === 'Reconocida').length,
      critical: demoItems.filter((a) => a.priority === 'Crítica' && a.status === 'Activa').length,
      high: demoItems.filter((a) => a.priority === 'Alta' && a.status === 'Activa').length,
      medium: demoItems.filter((a) => a.priority === 'Media' && a.status === 'Activa').length,
      info: demoItems.filter((a) => a.priority === 'Informativa' && a.status === 'Activa').length,
      source: 'demo-mock',
    };
  },
};
