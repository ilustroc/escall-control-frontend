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
  async getCarteras(): Promise<Portfolio[]> {
    const res = await request<{ data: Portfolio[] }>('/catalogs/carteras');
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
