import { request, ApiResponse } from './httpClient';
import { User } from '../../types';

export interface RoleItem {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface AdminUsersResponse {
  data: User[];
  roles: RoleItem[];
}

export interface SystemParameterItem {
  id: string;
  key: string;
  value: string;
  type: string;
  description?: string;
  updatedAt?: string;
}

export const adminApi = {
  /**
   * Lista de usuarios y roles disponibles
   */
  async getUsers(): Promise<AdminUsersResponse> {
    return await request<AdminUsersResponse>('/admin/users');
  },

  /**
   * Registro de nuevo usuario
   */
  async createUser(payload: { name: string; email: string; password?: string; role_id: string | number; advisor_id?: string | number; active?: boolean }): Promise<ApiResponse<User>> {
    return await request<ApiResponse<User>>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Actualización de usuario existente
   */
  async updateUser(id: string | number, payload: { name: string; email: string; password?: string; role_id: string | number; advisor_id?: string | number; active?: boolean }): Promise<ApiResponse<User>> {
    return await request<ApiResponse<User>>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Activa o desactiva la cuenta de un usuario
   */
  async toggleUserStatus(id: string | number): Promise<ApiResponse<any>> {
    return await request<ApiResponse<any>>(`/admin/users/${id}/toggle-status`, {
      method: 'PATCH',
    });
  },

  /**
   * Lista de parámetros operativos
   */
  async getParameters(): Promise<SystemParameterItem[]> {
    const res = await request<ApiResponse<SystemParameterItem[]>>('/admin/parameters');
    return res.data;
  },

  /**
   * Actualiza un parámetro del sistema
   */
  async updateParameter(id: string | number, value: string, description?: string): Promise<ApiResponse<SystemParameterItem>> {
    return await request<ApiResponse<SystemParameterItem>>(`/admin/parameters/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ value, description }),
    });
  },
};
