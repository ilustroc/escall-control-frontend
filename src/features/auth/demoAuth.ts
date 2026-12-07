import {
  apiFetch,
  clearAuthToken,
  getAuthToken,
  isApiMode,
  setAuthToken,
} from '../../services/apiConfig';
import { DEMO_ADVISOR_PRIMARY_ID } from '../clients/mocks/clients.mock';
import type { UserRole } from '../../types/roles';

export const DEMO_EMAIL = 'admin@demo.test';
export const DEMO_PASSWORD = 'EscallDemo2026!';

export interface Session {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: UserRole;
  portfolio?: string;
  advisorId?: string;
  advisorName?: string | null;
  lastLogin?: string | null;
  permissions?: string[];
}

export interface DemoAccountPreset extends Session {
  password: string;
  shortDesc: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccountPreset[] = [
  {
    id: 'usr-01',
    name: 'Fernando Quiñones',
    firstName: 'Fernando',
    email: 'admin@demo.test',
    password: DEMO_PASSWORD,
    role: 'Administrador',
    portfolio: 'Todas las carteras',
    shortDesc: 'Administración general, usuarios, parámetros, plantillas e integraciones',
  },
  {
    id: 'usr-02',
    name: 'Andrea Mendoza',
    firstName: 'Andrea',
    email: 'supervisor@demo.test',
    password: DEMO_PASSWORD,
    role: 'Supervisor',
    portfolio: 'Todas las carteras',
    shortDesc: 'Supervisión operativa, rendimiento, clientes, alertas y reportes',
  },
  {
    id: 'usr-03',
    name: 'Jorge Salazar',
    firstName: 'Jorge',
    email: 'analista@demo.test',
    password: DEMO_PASSWORD,
    role: 'Analista',
    portfolio: 'Cartera Banca Minorista / Tarjetas',
    shortDesc: 'Indicadores, importaciones, análisis y reportes',
  },
  {
    id: 'usr-04',
    name: 'Carlos Ramírez',
    firstName: 'Carlos',
    email: 'asesor@demo.test',
    password: DEMO_PASSWORD,
    role: 'Asesor',
    portfolio: 'Cartera Banca Minorista / Tarjetas',
    advisorId: DEMO_ADVISOR_PRIMARY_ID,
    shortDesc: 'Clientes asignados, gestiones, promesas y pagos',
  },
];

function normalizeBackendRole(rawRole: string | undefined): UserRole {
  const r = (rawRole ?? '').trim().toLowerCase();
  if (r.includes('admin')) return 'Administrador';
  if (r.includes('super')) return 'Supervisor';
  if (r.includes('anali')) return 'Analista';
  return 'Asesor';
}

interface BackendUserPayload {
  id: string;
  name: string;
  email: string;
  role: string;
  status?: string;
  advisorId?: string | null;
  advisorName?: string | null;
  lastLogin?: string | null;
  permissions?: string[];
}

function mapBackendUserToSession(u: BackendUserPayload): Session {
  const firstName = u.name.trim().split(/\s+/)[0] || u.name;
  return {
    id: String(u.id),
    name: u.name,
    firstName,
    email: u.email,
    role: normalizeBackendRole(u.role),
    advisorId: u.advisorId ?? undefined,
    advisorName: u.advisorName ?? null,
    lastLogin: u.lastLogin ?? null,
    permissions: u.permissions,
  };
}

export function getDemoSessionByRole(role: UserRole): Session {
  const found = DEMO_ACCOUNTS.find((acc) => acc.role === role) ?? DEMO_ACCOUNTS[0];
  return {
    id: found.id,
    name: found.name,
    firstName: found.firstName,
    email: found.email,
    role: found.role,
    portfolio: found.portfolio,
    advisorId: found.advisorId,
  };
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<{ session: Session | null; error?: string }> {
  if (isApiMode() || import.meta.env.PROD) {
    try {
      const res = await apiFetch<{ token: string; user: BackendUserPayload }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email: email.trim(), password }),
        }
      );
      setAuthToken(res.token);
      return { session: mapBackendUserToSession(res.user) };
    } catch (err) {
      return {
        session: null,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo autenticar con el servidor.',
      };
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 260));
  const normalized = email.trim().toLowerCase();
  const matched = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalized && acc.password === password
  );
  if (!matched) {
    return {
      session: null,
      error:
        'Las credenciales ingresadas no coinciden. Verifica tu correo electrónico y contraseña.',
    };
  }
  return {
    session: {
      id: matched.id,
      name: matched.name,
      firstName: matched.firstName,
      email: matched.email,
      role: matched.role,
      portfolio: matched.portfolio,
      advisorId: matched.advisorId,
    },
  };
}

export async function restoreApiSession(): Promise<Session | null> {
  if (!isApiMode()) return null;
  if (!getAuthToken()) return null;
  try {
    const res = await apiFetch<{ user: BackendUserPayload }>('/api/auth/me');
    return mapBackendUserToSession(res.user);
  } catch {
    clearAuthToken();
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  if (isApiMode() && getAuthToken()) {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local token even if server already expired it
    }
  }
  clearAuthToken();
}
