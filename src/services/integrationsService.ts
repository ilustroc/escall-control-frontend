import { APP_DATA_MODE, API_BASE_URL, apiFetch } from './apiConfig';
import { getBrowserNotificationPermission } from './notificationsService';

export type IntegrationStatus =
  | 'Disponible'
  | 'Conectado'
  | 'Desactivado'
  | 'Sin configurar'
  | 'Sin conexión'
  | 'Error'
  | 'No compatible';

export type ManagedProvider = 'ilovepdf' | 'brevo' | 'alerts';

export interface AdminIntegrationSummary {
  provider: ManagedProvider;
  displayName: string;
  category: 'external' | 'internal';
  enabled: boolean;
  isConfigured: boolean;
  lockedByServer: boolean;
  configurationSource: 'server' | 'system';
  configurationSourceLabel: string;
  status: IntegrationStatus;
  statusCode: string;
  configuredFields: string[];
  settings: Record<string, unknown>;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastErrorCode: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface IntegrationAuditItem {
  id: string;
  action: string;
  actionLabel: string;
  result: string;
  userName: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface IntegrationTestResponse {
  ok: boolean;
  statusCode?: string;
  message: string;
  durationMs?: number;
  sizeBytes?: number;
  messageId?: string | null;
  integration?: AdminIntegrationSummary;
}

export interface ApiIntegrationCardItem {
  id: string;
  provider?: ManagedProvider;
  name: string;
  status: IntegrationStatus;
  lastChecked: string;
  configSummary: string;
  technicalDetails: string;
  canTest: boolean;
  configurationSourceLabel?: string;
  lockedByServer?: boolean;
  managed?: AdminIntegrationSummary;
}

export async function fetchAdminIntegrations(): Promise<AdminIntegrationSummary[]> {
  const res = await apiFetch<{ data: AdminIntegrationSummary[] }>('/api/admin/integrations');
  return res.data;
}

export async function updateAdminIntegration(
  provider: ManagedProvider,
  payload: Record<string, unknown>
): Promise<{ message: string; data: AdminIntegrationSummary }> {
  return apiFetch<{ message: string; data: AdminIntegrationSummary }>(
    `/api/admin/integrations/${provider}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}

export async function toggleAdminIntegrationStatus(
  provider: ManagedProvider,
  enabled: boolean
): Promise<{ message: string; data: AdminIntegrationSummary }> {
  return apiFetch<{ message: string; data: AdminIntegrationSummary }>(
    `/api/admin/integrations/${provider}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    }
  );
}

export async function testAdminIntegration(
  provider: ManagedProvider
): Promise<IntegrationTestResponse> {
  return apiFetch<IntegrationTestResponse>(`/api/admin/integrations/${provider}/test`, {
    method: 'POST',
    timeoutMs: 25000,
  });
}

export async function convertTestDocumentILovePdf(): Promise<IntegrationTestResponse> {
  return apiFetch<IntegrationTestResponse>('/api/admin/integrations/ilovepdf/convert-test', {
    method: 'POST',
    timeoutMs: 60000,
  });
}

export async function sendTestEmailBrevo(recipientEmail: string): Promise<IntegrationTestResponse> {
  return apiFetch<IntegrationTestResponse>('/api/admin/integrations/brevo/send-test', {
    method: 'POST',
    body: JSON.stringify({ recipient_email: recipientEmail }),
    timeoutMs: 25000,
  });
}

export async function fetchIntegrationAudit(
  provider: ManagedProvider
): Promise<IntegrationAuditItem[]> {
  const res = await apiFetch<{ data: IntegrationAuditItem[] }>(
    `/api/admin/integrations/${provider}/audit`
  );
  return res.data;
}

export async function deleteIntegrationCredentials(
  provider: ManagedProvider,
  currentPassword: string
): Promise<{ message: string; data: AdminIntegrationSummary }> {
  return apiFetch<{ message: string; data: AdminIntegrationSummary }>(
    `/api/admin/integrations/${provider}/credentials`,
    {
      method: 'DELETE',
      body: JSON.stringify({ current_password: currentPassword }),
    }
  );
}

export function evaluateIntegrationsStatus(): ApiIntegrationCardItem[] {
  const now = new Date().toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const hasApiBackend = APP_DATA_MODE === 'api' && Boolean(API_BASE_URL);
  const notifPerm = getBrowserNotificationPermission();
  const notifStatus: IntegrationStatus =
    notifPerm === 'unsupported'
      ? 'No compatible'
      : notifPerm === 'granted'
      ? 'Conectado'
      : notifPerm === 'denied'
      ? 'Error'
      : 'Disponible';

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const hasClipboard = typeof navigator !== 'undefined' && Boolean(navigator.clipboard);

  return [
    {
      id: 'escall-rest',
      name: 'ESCALL API',
      status: hasApiBackend ? 'Conectado' : 'Sin conexión',
      lastChecked: now,
      configurationSourceLabel: 'Administrada desde el servidor',
      lockedByServer: true,
      configSummary: hasApiBackend
        ? `Endpoint: ${API_BASE_URL}`
        : 'Entorno local sin servidor backend enlazado.',
      technicalDetails:
        'Infraestructura central Laravel + MySQL. Las credenciales de base de datos, APP_KEY y CRM permanecen exclusivamente en el servidor.',
      canTest: true,
    },
    {
      id: 'ilovepdf-api',
      provider: 'ilovepdf',
      name: 'iLovePDF API',
      status: 'Sin configurar',
      lastChecked: '—',
      configurationSourceLabel: 'Administrada desde el sistema',
      configSummary: 'Conversión de documentos Word (.docx) a PDF con almacenamiento cifrado en servidor.',
      technicalDetails:
        'Autenticación REST v1 con claves cifradas en base de datos mediante Laravel Crypt y validación anti-SSRF.',
      canTest: true,
    },
    {
      id: 'brevo-api',
      provider: 'brevo',
      name: 'Brevo API',
      status: 'Sin configurar',
      lastChecked: '—',
      configurationSourceLabel: 'Administrada desde el sistema',
      configSummary: 'Envío de correo transaccional corporativo con API Key cifrada en servidor.',
      technicalDetails:
        'API REST v3 para notificaciones operativas y comprobantes institucionales con remitente configurado.',
      canTest: true,
    },
    {
      id: 'alerts-api',
      provider: 'alerts',
      name: 'Alertas API',
      status: hasApiBackend ? 'Conectado' : 'Sin conexión',
      lastChecked: now,
      configurationSourceLabel: 'Administrada desde el sistema',
      configSummary: 'Categorías, prioridades y canales activos de alertas operativas.',
      technicalDetails:
        'Motor de alertas operativas sobre promesas, sincronización, importaciones, pagos y documentos.',
      canTest: true,
    },
    {
      id: 'web-notifications',
      name: 'Web Notifications API',
      status: notifStatus,
      lastChecked: now,
      configurationSourceLabel: 'API del navegador',
      configSummary:
        notifPerm === 'granted'
          ? 'Permiso concedido.'
          : notifPerm === 'denied'
          ? 'Permiso rechazado en el navegador.'
          : notifPerm === 'unsupported'
          ? 'Navegador no compatible.'
          : 'Permiso pendiente de autorización del usuario.',
      technicalDetails:
        'Notificaciones nativas del navegador para alertas operativas mientras la sesión está activa.',
      canTest: notifPerm !== 'unsupported',
    },
    {
      id: 'web-speech',
      name: 'Web Speech API',
      status: hasSpeech ? 'Disponible' : 'No compatible',
      lastChecked: now,
      configurationSourceLabel: 'API del navegador',
      configSummary: hasSpeech
        ? 'Motor speechSynthesis detectado.'
        : 'No disponible en este navegador.',
      technicalDetails:
        'Síntesis de voz en español bajo demanda integrada en accesibilidad.',
      canTest: hasSpeech,
    },
    {
      id: 'clipboard-api',
      name: 'Clipboard API',
      status: hasClipboard ? 'Conectado' : 'No compatible',
      lastChecked: now,
      configurationSourceLabel: 'API del navegador',
      configSummary: hasClipboard
        ? 'Disponible en contexto seguro.'
        : 'No disponible en este contexto.',
      technicalDetails:
        'Copiado directo de DNI, códigos de operación, teléfonos y variables de plantillas.',
      canTest: hasClipboard,
    },
  ];
}
