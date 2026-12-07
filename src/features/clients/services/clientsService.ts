import { DEMO_ADVISOR_PRIMARY_ID, MOCK_CLIENTS } from '../mocks/clients.mock';
import type {
  Client,
  ClientAccessContext,
  ClientDetailResult,
  ClientSearchItem,
  ClientSearchOptions,
} from '../types/client.types';

/**
 * Normaliza cadenas eliminando tildes/diacríticos y convirtiendo a minúsculas
 * para realizar búsquedas insensibles a mayúsculas, minúsculas y acentos.
 */
export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Formateador seguro: nunca inventa valores ni sustituye ausencias por cero.
 */
export function displayOrEmpty(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return 'Sin información';
  const str = String(value).trim();
  if (!str || str.toUpperCase() === 'NULL' || str === '1900-01-01') {
    return 'Sin información';
  }
  return str;
}

export function formatMoneyOrEmpty(
  amount: number | null | undefined,
  currency: string | null | undefined = 'PEN'
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Sin información';
  }
  const symbol = currency === 'USD' ? 'US$' : 'S/';
  return `${symbol} ${new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

/**
 * Filtra los registros según el alcance demostrativo del perfil autenticado.
 * IMPORTANTE: En producción esta restricción debe aplicarse obligatoriamente
 * en el backend Laravel en cada endpoint REST.
 */
function canAccessClient(client: Client, access: ClientAccessContext): boolean {
  if (access.role !== 'Asesor') return true;
  const effectiveAdvisorId = access.advisorId || DEMO_ADVISOR_PRIMARY_ID;
  return client.assignedAdvisorId === effectiveAdvisorId;
}

function toSearchItem(client: Client): ClientSearchItem {
  return {
    id: client.id,
    documentNumber: client.documentNumber,
    fullName: client.fullName,
    portfolio: client.portfolio,
    operationsCount: client.operations.length,
    assignedAdvisorId: client.assignedAdvisorId,
    assignedAdvisorName: client.assignedAdvisorName,
    clientStatus: client.clientStatus,
  };
}

/**
 * Servicio preparado para reemplazar posteriormente los mocks locales
 * por llamadas HTTP REST al backend Laravel (p. ej. GET /api/clients?q=...).
 */
export const clientsService = {
  async searchClients(
    rawQuery: string,
    access: ClientAccessContext,
    _options?: ClientSearchOptions
  ): Promise<ClientSearchItem[]> {
    // Simula latencia ligera de red para validar estados de carga en la interfaz
    await new Promise((resolve) => setTimeout(resolve, 220));

    const normalizedQuery = normalizeSearchText(rawQuery);
    if (!normalizedQuery) return [];

    const isNumericOnly = /^\d+$/.test(normalizedQuery);
    const tokens = normalizedQuery.split(' ').filter(Boolean);

    const accessibleClients = MOCK_CLIENTS.filter((client) =>
      canAccessClient(client, access)
    );

    const matched = accessibleClients.filter((client) => {
      // 1. Coincidencia exacta por DNI cuando el criterio ingresado es numérico
      if (isNumericOnly) {
        return client.documentNumber === normalizedQuery;
      }

      // 2. Coincidencia parcial por nombres, apellidos o nombre completo (sin tildes ni mayúsculas)
      const normalizedFullName = normalizeSearchText(client.fullName);
      return tokens.every((token) => normalizedFullName.includes(token));

      // Extensión futura (deshabilitada sin autorización):
      // Búsqueda por código de operación (operation.operationCode)
    });

    return matched.map(toSearchItem);
  },

  async getClientById(
    clientId: string,
    access: ClientAccessContext
  ): Promise<ClientDetailResult> {
    await new Promise((resolve) => setTimeout(resolve, 180));

    const found = MOCK_CLIENTS.find((client) => client.id === clientId);
    if (!found) {
      return {
        status: 'not_found',
        message: 'No se encontró una ficha de cliente con el identificador solicitado.',
      };
    }

    if (!canAccessClient(found, access)) {
      return {
        status: 'forbidden',
        message:
          'Este cliente no pertenece a tu cartera asignada bajo el perfil Asesor. En producción esta restricción se valida en el servidor backend.',
      };
    }

    return { status: 'found', client: found };
  },
};
