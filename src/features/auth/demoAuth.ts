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

export async function demoLogin(
  email: string,
  password: string
): Promise<Session | null> {
  await new Promise((resolve) => setTimeout(resolve, 260));
  const normalized = email.trim().toLowerCase();
  const matched = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalized && acc.password === password
  );
  if (!matched) return null;
  return {
    id: matched.id,
    name: matched.name,
    firstName: matched.firstName,
    email: matched.email,
    role: matched.role,
    portfolio: matched.portfolio,
    advisorId: matched.advisorId,
  };
}
