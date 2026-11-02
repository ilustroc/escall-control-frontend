/**
 * Configuración de conexión HTTP con el backend Laravel
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Determina si el frontend debe comunicarse con la API REST de Laravel
 * o utilizar el modo local demostrativo (fallback a storage / localStorage).
 */
export const isApiEnabled = (): boolean => {
  return import.meta.env.VITE_USE_API === 'true';
};

export const AUTH_TOKEN_KEY = 'escall_auth_token';
