/**
 * Cliente HTTP centralizado para ESCALL Control.
 * - Diferencia estrictamente el modo API REST del modo local.
 * - Gestiona tokens Sanctum, cabeceras, timeouts, JSON, FormData y descargas binarias.
 * - Evita duplicar el prefijo /api y nunca establece Content-Type application/json en FormData.
 */

export type DataMode = 'demo' | 'api';

const TOKEN_STORAGE_KEY = 'escall-sanctum-token';

const rawMode = (import.meta.env.VITE_APP_DATA_MODE as string | undefined)
  ?.trim()
  .toLowerCase();

// En compilación de producción (import.meta.env.PROD) siempre opera en modo API real.
export const APP_DATA_MODE: DataMode =
  import.meta.env.PROD || rawMode === 'api' ? 'api' : 'demo';

function normalizeBaseUrl(raw: string | undefined): string {
  const cleaned = (raw ?? '').trim().replace(/\/+$/, '');
  if (!cleaned && import.meta.env.PROD) {
    // Subdominio HTTPS único: React en raíz (/) y Laravel bajo /api
    return '/api';
  }
  return cleaned;
}

export const API_BASE_URL: string = normalizeBaseUrl(
  import.meta.env.VITE_API_BASE_URL as string | undefined
);

export function isDemoMode(): boolean {
  return APP_DATA_MODE === 'demo';
}

export function isApiMode(): boolean {
  return APP_DATA_MODE === 'api';
}

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage error
  }
}

export function clearAuthToken(): void {
  try {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
}

export function buildApiUrl(endpoint: string): string {
  const base = API_BASE_URL;
  let path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (base.endsWith('/api') && path.startsWith('/api/')) {
    path = path.slice(4);
  } else if (base.endsWith('/api') && path === '/api') {
    path = '';
  }
  return `${base}${path}`;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit & { timeoutMs?: number }
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError('VITE_API_BASE_URL no está configurada.', 0);
  }

  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? 15000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const token = getAuthToken();
  const isFormData = options?.body instanceof FormData;
  const headers = new Headers(options?.headers ?? {});
  headers.set('Accept', 'application/json');
  if (isFormData) {
    headers.delete('Content-Type');
  } else if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(buildApiUrl(endpoint), {
      ...options,
      headers,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') ?? '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : null;

    if (!response.ok) {
      const errors = payload && typeof payload.errors === 'object' && payload.errors
        ? Object.values(payload.errors).flat().join(' ')
        : '';
      const msg =
        (payload && typeof payload.message === 'string' && payload.message) || errors ||
        `Error HTTP ${response.status} al consultar ${endpoint}.`;
      if (response.status === 401) {
        clearAuthToken();
      }
      throw new ApiError(msg, response.status);
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Tiempo de espera agotado al conectar con el servidor.', 408);
    }
    throw new ApiError(
      'No se pudo establecer conexión con el servidor backend.',
      0
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function apiDownloadBlob(endpoint: string): Promise<Blob> {
  if (!API_BASE_URL) {
    throw new ApiError('VITE_API_BASE_URL no está configurada.', 0);
  }
  const token = getAuthToken();
  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(buildApiUrl(endpoint), { headers });
  if (!response.ok) {
    const payload = (response.headers.get('content-type') ?? '').includes('application/json')
      ? await response.json().catch(() => null)
      : null;
    throw new ApiError(
      payload && typeof payload.message === 'string' ? payload.message : `Error HTTP ${response.status} al descargar archivo.`,
      response.status
    );
  }
  return await response.blob();
}
