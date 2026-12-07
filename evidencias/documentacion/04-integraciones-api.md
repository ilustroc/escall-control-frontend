# 04 — Integraciones API y Arquitectura Híbrida de Credenciales

ESCALL Control centraliza el monitoreo y administración de integraciones externas, operativas y nativas del navegador en **Administración → Integraciones API** (`/administracion/integraciones`).

---

## 1. Clasificación en 3 categorías de seguridad

| Categoría | Integraciones | Dónde se configuran | Acceso en el panel |
| --- | --- | --- | --- |
| **A. Administrables desde el panel (cifradas en MySQL)** | `iLovePDF API`, `Brevo API`, `Alertas API` | Base de datos (`integration_configs` + `integration_credentials` cifradas con Laravel `Crypt` / `APP_KEY`) con respaldo opcional en `.env` | Solo **Administrador activo** con confirmación de contraseña actual |
| **B. Exclusivas del servidor (`.env` / infraestructura)** | `ESCALL API`, `APP_KEY`, MySQL, CRM, SP, `DatabaseGuard` | Exclusivamente archivo `.env` del servidor | Solo lectura (estado técnico, latencia y `DatabaseGuard`) |
| **C. APIs nativas del navegador** | `Web Notifications API`, `Web Speech API`, `Clipboard API` | Permisos y capacidades del navegador del usuario | Comprobación interactiva y preferencias de accesibilidad |

---

## 2. Orden de resolución híbrida (`IntegrationConfigService`)

1. **Modo bloqueado en servidor (`*_LOCKED_BY_SERVER=true`):** prevalece el `.env` del servidor y el panel bloquea ediciones/eliminaciones (`HTTP 403`).
2. **Credenciales cifradas en MySQL (`integration_credentials`):** almacenadas con el cast `'encrypted'` de Laravel (`APP_KEY`). Ningún secreto se expone en respuestas JSON, logs ni auditoría.
3. **Respaldo en `.env` (`config/services.php`):** utilizado solo cuando no existe credencial registrada en base de datos.

---

## 3. Endpoints administrativos (Laravel Sanctum + Rate Limiting)

Todos los endpoints bajo `/api/admin/integrations` exigen autenticación Sanctum, rol **Administrador activo** y protección contra fuerza bruta (`throttle:30,1`, pruebas `throttle:15,1`, envío/conversión `throttle:10,1`):

- `GET /api/admin/integrations` — Resumen no sensible de `ilovepdf`, `brevo` y `alerts`.
- `GET /api/admin/integrations/{provider}` — Estado y campos configurados (sin exponer secretos).
- `PUT /api/admin/integrations/{provider}` — Actualización de credenciales cifradas y ajustes no sensibles (requiere `current_password` para `ilovepdf` y `brevo`; los campos vacíos conservan la credencial existente).
- `PATCH /api/admin/integrations/{provider}/status` — Habilitar / deshabilitar integración.
- `POST /api/admin/integrations/{provider}/test` — Comprobación de conectividad (`POST /v1/auth` en iLovePDF sin consumir créditos; `GET /v3/account` en Brevo; verificación de tabla en Alertas).
- `POST /api/admin/integrations/ilovepdf/convert-test` — Conversión de documento DOCX sintético (sin PII) a PDF con validación anti-SSRF y encabezado `%PDF-`.
- `POST /api/admin/integrations/brevo/send-test` — Envío de correo de comprobación sin datos personales a un destinatario autorizado.
- `GET /api/admin/integrations/{provider}/audit` — Historial sanitizado de auditoría (`integration_audit_logs`).
- `DELETE /api/admin/integrations/{provider}/credentials` — Eliminación segura de credenciales cifradas con confirmación de contraseña.
