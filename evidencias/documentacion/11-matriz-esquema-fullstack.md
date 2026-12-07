# 11 — Matriz de Correspondencia Full Stack (Frontend ↔ Backend Laravel ↔ Esquema de Referencia)

> **Nota de confidencialidad:** Esta matriz documenta únicamente correspondencias conceptuales de dominio y arquitectura lógica, sin exponer credenciales, hosts ni detalles privados de infraestructura productiva.

## 1. Correspondencia de Entidades y Tablas

| Dominio Frontend (React/TS) | Backend ESCALL Control (Laravel / `escall_control_ihm`) | Referencia de Esquema (`Escall-Production`) | Notas de adaptación |
| :--- | :--- | :--- | :--- |
| **Carteras** (`portfolio`) | `portfolios`, `portfolio_aliases`, `entities` | `carteras`, `cartera_aliases` | Carteras comerciales (`KP INVEST`, `TEC CENTER`, `EXPERTIS`) desacopladas de campañas CRM. |
| **Clientes y Operaciones** (`Client`, `Operation`) | `clients`, `client_accounts`, `assignments`, `assignment_periods` | `asignaciones`, `asignacion_versiones`, `stg_asignacion_analisis` | DNI, teléfono y código de operación como `VARCHAR`; montos en `DECIMAL(12,2)`; campos 360° agregados de forma aditiva. |
| **Gestiones** (`GlobalInteractionRecord`) | `interactions`, `staging_interactions` | `gestiones_sp`, `llamadas_intentos`, `vw_gestiones_homologadas` | Solo lectura operativa; historial CRM preservado sin ediciones arbitrarias. |
| **Tipificaciones** | `contact_groups`, `contact_results`, `contact_result_aliases` | `tipificaciones`, `tipificaciones_homologaciones` | Catálogos homologados sin asumir igualdad de IDs entre sistemas. |
| **Promesas de pago** (`GlobalPromiseRecord`) | `payment_promises` | Derivadas de tipificación homologada | Reglas de negocio preservadas en el backend sin alteración unilateral. |
| **Pagos y Conciliación** (`GlobalPaymentRecord`) | `payments`, `payment_reconciliations` | `pagos` | Precisión `DECIMAL`, diferenciando registrado vs conciliado. |
| **Sincronización** (`SyncJobRecord`) | `sync_runs`, `sync_cursors` | `sp_ingesta_runs`, `sp_ingesta_cursors`, `sp_ingesta_rejections` | Protegido mediante `DatabaseGuard` contra escrituras accidentales en bases productivas. |
| **Importaciones** (`ImportJobRecord`) | `file_imports`, `file_import_observations` | `importaciones_asignaciones` | Validación de columnas/filas y observaciones descargables. |
| **Alertas** (`OperationalAlert`) | `operational_alerts` | N/A (propio de ESCALL Control) | `GET /api/alerts`, `GET /api/alerts/summary`, `GET /api/alerts/{id}`, `POST /api/alerts/{id}/ack`. |
| **Notificaciones** (`SystemNotification`) | `user_notifications`, `user_notification_preferences` *(Nuevo)* | N/A (propio de ESCALL Control) | Persistencia por usuario sincronizada al reconocer alertas + Web Notifications API en navegador. |
| **Gestión Documental** (`DocumentTemplateRecord`, `GeneratedDocumentRecord`) | `document_templates`, `document_template_versions`, `document_template_variables`, `generated_documents`, `document_conversion_logs` *(Nuevo)* | `reportes_configuraciones`, `reportes_envios` | Motor **PHPWord** en backend + adaptador **iLovePDF API** (en estado *Sin configurar* sin claves privadas). |
| **Usuarios y Seguridad** (`Session`, `AdminUserRecord`) | `users`, `roles`, `advisors`, `personal_access_tokens`, `audit_logs` | `users` | Laravel Sanctum Bearer Token, hashing bcrypt, throttle en login, cuentas inactivas bloqueadas (403) y permisos efectivos en español. |

## 2. Evidencia de Peticiones REST Reales Verificadas (`127.0.0.1:5174` ↔ `127.0.0.1:8000`)
- `200 POST /api/auth/login` (Sanctum token + perfil `Fernando Quiñones` + permisos en español)
- `200 GET /api/health` (`status: ok`, `database: connected`, `databaseGuard: true`, `phpwordAvailable: true`, `ilovepdfConfigured: false`)
- `200 GET /api/alerts?include_demo=1`, `200 GET /api/alerts/summary`
- `200 GET /api/notifications`, `200 GET /api/notifications/preferences`
- `200 GET /api/sync/runs`, `200 GET /api/advisors/performance`
- `200 GET /api/interactions`, `200 GET /api/promises`, `200 GET /api/payments`
- `200 GET /api/imports`, `200 GET /api/admin/users`, `200 GET /api/admin/templates`, `200 GET /api/documents`
- `200 POST /api/auth/logout` (revocación de token Sanctum)
