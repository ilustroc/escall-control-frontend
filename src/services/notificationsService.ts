/**
 * Servicio real para Web Notifications API del navegador.
 * - Notification.requestPermission() solo se invoca mediante interacción explícita del usuario.
 * - Maneja correctamente: granted, denied, default y navegadores no compatibles.
 * - No afirma soporte de Web Push en segundo plano (eso requiere Service Workers + servidor Push).
 */

export type BrowserNotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export function getBrowserNotificationPermission(): BrowserNotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function sendBrowserNotification(
  title: string,
  body: string
): { sent: boolean; reason?: string } {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      sent: false,
      reason: 'Este navegador no soporta la Web Notifications API.',
    };
  }
  if (Notification.permission !== 'granted') {
    return {
      sent: false,
      reason:
        Notification.permission === 'denied'
          ? 'El permiso de notificaciones fue rechazado en el navegador. Las notificaciones internas siguen operativas.'
          : 'Primero debe activar las notificaciones del navegador mediante el botón correspondiente.',
    };
  }

  try {
    new Notification(title, {
      body,
      icon: '/escall-logo-original.png',
    });
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason:
        err instanceof Error
          ? err.message
          : 'No se pudo emitir la notificación del navegador.',
    };
  }
}
