/**
 * Configuración centralizada de entorno para diferenciar el Modo Demostración
 * del futuro Modo API REST contra el backend Laravel de ESCALL Control.
 *
 * REGLA ESTRICTA: Si VITE_APP_DATA_MODE === 'api', el sistema NO debe hacer
 * fallback silencioso a datos ficticios; debe informar el error de red/backend.
 */

export type DataMode = 'demo' | 'api';

const rawMode = (import.meta.env.VITE_APP_DATA_MODE as string | undefined)
  ?.trim()
  .toLowerCase();

export const APP_DATA_MODE: DataMode = rawMode === 'api' ? 'api' : 'demo';

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';

export function isDemoMode(): boolean {
  return APP_DATA_MODE === 'demo';
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  if (isDemoMode()) {
    throw new Error(
      'apiFetch fue invocado en modo demostración. Use el adaptador mock correspondiente.'
    );
  }
  if (!API_BASE_URL) {
    throw new Error(
      'VITE_API_BASE_URL no está configurada para el modo API REST.'
    );
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(
      `Error HTTP ${response.status} al consultar ${endpoint} en el servidor backend.`
    );
  }

  return (await response.json()) as T;
}
