import { APP_DATA_MODE, API_BASE_URL } from './apiConfig';
import { getBrowserNotificationPermission } from './notificationsService';

export type IntegrationStatus =
  | 'Disponible'
  | 'Conectado'
  | 'Sin configurar'
  | 'Sin conexión'
  | 'Error'
  | 'No compatible';

export interface ApiIntegrationCardItem {
  id: string;
  name: string;
  status: IntegrationStatus;
  lastChecked: string;
  configSummary: string;
  technicalDetails: string;
  canTest: boolean;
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
      configSummary: hasApiBackend
        ? `Endpoint: ${API_BASE_URL}`
        : 'Entorno local sin servidor backend enlazado (VITE_APP_DATA_MODE=demo).',
      technicalDetails:
        'Backend REST Laravel + MySQL para clientes, operaciones, gestiones, promesas, pagos y usuarios.',
      canTest: true,
    },
    {
      id: 'alerts-api',
      name: 'Alertas API',
      status: hasApiBackend ? 'Disponible' : 'Sin conexión',
      lastChecked: now,
      configSummary: 'Contratos REST: GET /api/alerts, GET /api/alerts/{id}, POST /api/alerts/{id}/ack, GET /api/alerts/summary.',
      technicalDetails:
        'En entorno local opera mediante adaptador centralizado en memoria/localStorage.',
      canTest: true,
    },
    {
      id: 'web-notifications',
      name: 'Web Notifications API',
      status: notifStatus,
      lastChecked: now,
      configSummary:
        notifPerm === 'granted'
          ? 'Permiso concedido.'
          : notifPerm === 'denied'
          ? 'Permiso rechazado en el navegador.'
          : notifPerm === 'unsupported'
          ? 'Navegador no compatible.'
          : 'Permiso pendiente de autorización del usuario.',
      technicalDetails:
        'Notificaciones nativas mientras la pestaña está abierta. Web Push en segundo plano requiere Service Workers.',
      canTest: notifPerm !== 'unsupported',
    },
    {
      id: 'ilovepdf-api',
      name: 'iLovePDF API',
      status: 'Sin configurar',
      lastChecked: now,
      configSummary: 'Credenciales privadas gestionadas exclusivamente desde backend Laravel.',
      technicalDetails:
        'Conversión Office (.docx vía PHPWord) a PDF. Respaldo local disponible con jsPDF sin llamadas externas.',
      canTest: true,
    },
    {
      id: 'web-speech',
      name: 'Web Speech API',
      status: hasSpeech ? 'Disponible' : 'No compatible',
      lastChecked: now,
      configSummary: hasSpeech
        ? 'Motor speechSynthesis detectado.'
        : 'No disponible en este navegador.',
      technicalDetails:
        'Síntesis de voz en español bajo demanda integrada en el panel de accesibilidad.',
      canTest: hasSpeech,
    },
    {
      id: 'clipboard-api',
      name: 'Clipboard API',
      status: hasClipboard ? 'Conectado' : 'No compatible',
      lastChecked: now,
      configSummary: hasClipboard
        ? 'Disponible en contexto seguro.'
        : 'No disponible en este contexto.',
      technicalDetails:
        'Copiado directo de DNI, códigos de operación, teléfonos y variables de plantillas.',
      canTest: hasClipboard,
    },
    {
      id: 'brevo-api',
      name: 'Brevo API',
      status: 'Sin configurar',
      lastChecked: '—',
      configSummary: 'Requiere dominio corporativo verificado y clave en backend.',
      technicalDetails:
        'Envío de correo transaccional corporativo para constancias y reportes.',
      canTest: false,
    },
  ];
}
