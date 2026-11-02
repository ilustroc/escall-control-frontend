import { request } from './httpClient';
import { AUTH_TOKEN_KEY } from './config';
import { User } from '../../types';

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  /**
   * Inicia sesión en Laravel Sanctum y almacena el Bearer token en localStorage.
   */
  async login(email: string, password?: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password: password || 'Demo2026*',
        }),
      });

      if (response.token && typeof localStorage !== 'undefined') {
        localStorage.setItem(AUTH_TOKEN_KEY, response.token);
      }

      return {
        success: true,
        user: response.user,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Error al iniciar sesión en el servidor.',
      };
    }
  },

  /**
   * Cierra sesión en el backend y elimina el token local.
   */
  async logout(): Promise<void> {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // Ignorar errores al cerrar sesión
    } finally {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    }
  },

  /**
   * Consulta el usuario autenticado actualmente a partir del token guardado.
   */
  async me(): Promise<User | null> {
    try {
      const response = await request<{ user: User }>('/auth/me');
      return response.user;
    } catch {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
      return null;
    }
  },
};
