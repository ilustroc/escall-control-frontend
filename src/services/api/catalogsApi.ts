import { request } from './httpClient';
import { Advisor, Portfolio } from '../../types';

export interface ContactResultDto {
  id: number;
  code: string;
  name: string;
  groupId: number;
  groupCode?: string;
  groupName?: string;
  isEffectiveContact: boolean;
  generatesPromise: boolean;
}

export interface ContactGroupDto {
  id: number;
  code: string;
  name: string;
  order: number;
  results: ContactResultDto[];
}

export interface TipificacionesResponse {
  groups: ContactGroupDto[];
  results: ContactResultDto[];
}

export const catalogsApi = {
  /**
   * Catálogo de carteras y entidades activas
   */
  async getCarteras(params?: { type?: string; exclude_demo?: boolean }): Promise<Portfolio[]> {
    const query = new URLSearchParams();
    if (params?.type) query.append('type', params.type);
    if (params?.exclude_demo) query.append('exclude_demo', 'true');
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await request<{ data: Portfolio[] }>(`/catalogs/carteras${qs}`);
    return res.data;
  },

  /**
   * Catálogo de asesores
   */
  async getAsesores(): Promise<Advisor[]> {
    const res = await request<{ data: Advisor[] }>('/catalogs/asesores');
    return res.data;
  },

  /**
   * Catálogo de grupos y 15 tipificaciones oficiales
   */
  async getTipificaciones(): Promise<TipificacionesResponse> {
    return await request<TipificacionesResponse>('/catalogs/tipificaciones');
  },
};
