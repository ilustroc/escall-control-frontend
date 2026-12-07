# 09 — Matriz de Cumplimiento de Requisitos y Rúbrica

| Requisito / Criterio | Estado | Evidencia principal |
| :--- | :---: | :--- |
| Identidad visual ESCALL Perú + logotipo original (`escall-logo-original.png`) | **Cumplido** | `01-login.png`, `02-dashboard.png` |
| Layout completo (Sidebar contraíble, buscador global, campana, perfil, breadcrumb, footer) | **Cumplido** | `02-dashboard.png`, `13-notificaciones.png` |
| 4 perfiles demostrativos (Admin, Supervisor, Analista, Asesor) + aislamiento de Asesor | **Cumplido** | `01-login.png`, `src/types/roles.ts`, pruebas QA #22 |
| Dashboard con filtros, 8 KPIs, gráficos reutilizables y modo demostrativo explícito | **Cumplido** | `02-dashboard.png`, `DashboardPage.tsx` |
| Centro de control con estados de sincronización y reintento demostrativo | **Cumplido** | `03-centro-control.png`, `ControlCenterPage.tsx` |
| Rendimiento de asesores con tabla comparativa, barras, tendencia y detalle | **Cumplido** | `04-rendimiento-asesores.png` |
| Gestiones (solo lectura CRM, filtros, ordenamiento, paginación, CSV, detalle) | **Cumplido** | `05-gestiones.png`, `InteractionsPage.tsx` |
| Clientes — Ficha 360° (DNI/nombre, múltiples coincidencias, 7 pestañas, Clipboard API) | **Cumplido** | `06-buscador-clientes.png` a `09-telefonos-cliente.png` |
| Promesas de pago (4 estados demostrativos, filtros, detalle, link a Ficha 360°) | **Cumplido** | `10-promesas-pago.png` |
| Pagos (Registrado/Conciliado/Observado, detalle, constancia interna PDF real) | **Cumplido** | `11-pagos.png`, `PaymentsPage.tsx` |
| Centro de alertas + Alerts API REST (`/api/alerts/*`) + reconocimiento sincronizado | **Cumplido** | `12-centro-alertas.png`, `alertsService.ts` |
| Notificaciones + Web Notifications API real (`requestPermission` + prueba) | **Cumplido** | `13-notificaciones.png`, `14-permiso-notificaciones.png` |
| Carga de datos (CSV/XLSX real con validación y duplicados) + Historial de importaciones | **Cumplido** | `15-carga-datos.png`, `16-historial-importaciones.png` |
| Reportes corporativos (8 tipos, vista previa = exportación CSV y PDF local) | **Cumplido** | `17-reportes.png` |
| Administración de usuarios (CRUD persistente, desactivación, auditoría) | **Cumplido** | `18-administracion-usuarios.png` |
| Parámetros del sistema (7 pestañas, marcado de reglas pendientes de negocio) | **Cumplido** | `19-parametros.png` |
| Plantillas documentales Word (`.docx` JSZip, variables, versiones, DOCX/PDF + iLovePDF preparado) | **Cumplido** | `20-plantillas-documentales.png` a `24-visualizacion-pdf.png` |
| Historial documental (diferenciación Motor local vs iLovePDF, descarga y reintento) | **Cumplido** | `25-historial-documental.png` |
| Integraciones API (7 tarjetas con estado real verificable y pruebas) | **Cumplido** | `26-integraciones-api.png` |
| Accesibilidad IHM (100–200%, alto contraste WCAG AA, reducción animaciones, Web Speech API) | **Cumplido** | `27-panel-accesibilidad.png` a `29-texto-ampliado.png` |
| Diseño responsive (1920, 1366, tablet, móvil) | **Cumplido** | `30-vista-movil.png` |
| Compilación limpia (`tsc && vite build`) y `npm audit` sin vulnerabilidades | **Cumplido** | `evidencias/pruebas/registro-validacion.md` |
| 30 capturas reales + 10 documentos + diagramas Mermaid | **Cumplido** | `evidencias/capturas/`, `evidencias/documentacion/`, `evidencias/diagramas/` |
