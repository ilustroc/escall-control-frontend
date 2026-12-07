# 06 — Pruebas Funcionales y Validación Técnica

## 1. Resultados de compilación y auditoría
- **Compilación (`npm.cmd run build`):** `tsc --noEmit && vite build` → **APROBADO** (0 errores TypeScript, 346 módulos transformados, build completado en 5.84 s).
- **Auditoría de seguridad (`npm.cmd audit`):** **0 vulnerabilidades encontradas** (106 paquetes auditados, incluyendo `jspdf` y `jszip`).
- **Servidor local:** Puerto `5173` ocupado por otra instancia; levantado exitosamente en **`http://127.0.0.1:5174/`** (HTTP 200).
- **Errores de consola del navegador:** **0 errores** durante todo el recorrido E2E.

## 2. Registro de los 26 flujos funcionales verificados
| # | Flujo probado | Resultado | Observación real |
| :---: | :--- | :---: | :--- |
| 1 | Iniciar sesión | **Aprobado** | Autocompletado de 4 roles y acceso limpio a `/dashboard`. |
| 2 | Consultar el dashboard | **Aprobado** | Saludo personalizado, filtros, 8 KPIs, 3 gráficos y tabla. |
| 3 | Buscar cliente por DNI (`90000001`) | **Aprobado** | Apertura directa de Ficha 360° (`/clientes/cli-demo-01`). |
| 4 | Buscar cliente por nombre (`VALVERDE`) | **Aprobado** | Tabla de 2 coincidencias (`90000001` y `90000002`). |
| 5 | Consultar ficha completa (Operaciones, Teléfonos, etc.) | **Aprobado** | Pestañas completas y campos nulos mostrados como "Sin información". |
| 6 | Revisar gestiones | **Aprobado** | Filtros, tabla de solo lectura y modal de detalle operativo. |
| 7 | Consultar promesas | **Aprobado** | KPIs de estado y salto directo a Ficha 360°. |
| 8 | Consultar pagos | **Aprobado** | Estados Registrado/Conciliado/Observado y constancia PDF. |
| 9 | Revisar una alerta | **Aprobado** | Modal de revisión y navegación al módulo relacionado. |
| 10 | Reconocer una alerta (`alt-demo-01`) | **Aprobado** | Estado cambió a `Reconocida` y contador bajó de 5 a 4. |
| 11 | Activar notificaciones del navegador | **Aprobado** | Botón explícito conectado a `Notification.requestPermission()`. |
| 12 | Enviar notificación de prueba | **Aprobado** | Registrada en historial interno y emitida si el navegador concede permiso. |
| 13 | Importar archivo sintético (CSV/XLSX) | **Implementado / Validado en código** | Parser real CSV + JSZip XLSX con vista previa y detección de duplicados. |
| 14 | Consultar historial de importaciones | **Aprobado** | 3 cargas iniciales + detalle de errores descargable en CSV. |
| 15 | Generar un reporte | **Aprobado** | 8 tipos de reporte con vista previa sincronizada a CSV y PDF local. |
| 16 | Cargar plantilla Word (`.docx`) | **Aprobado** | Modal con lector `JSZip` de `word/document.xml` y detección de `${...}`. |
| 17 | Consultar variables dinámicas | **Aprobado** | 10 variables con copiado 1-clic vía Clipboard API. |
| 18 | Generar documento (Motor local) | **Aprobado** | Barra de progreso `Completado 100%`, generación `.docx` y `.pdf` reales. |
| 19 | Descargar PDF real | **Aprobado** | Vista previa en `<iframe>` con `blob:` URL y botón de descarga PDF. |
| 20 | Consultar historial documental | **Aprobado** | Nuevo documento `DOC-2026-7652` registrado en la parte superior. |
| 21 | Crear y editar usuario ficticio | **Aprobado** | Creado `Andrea Torres Demo` (`andrea@demo.test`), listado y auditado. |
| 22 | Probar los cuatro roles | **Aprobado** | Cambio de perfil en header; `Asesor` restringe sidebar y bloquea DNI `90000005`. |
| 23 | Activar alto contraste | **Aprobado** | Modo WCAG AA aplicado limpiamente sin pérdida de legibilidad. |
| 24 | Ampliar texto al 200% | **Aprobado** | Escalado fluido y desplazable sin superposiciones críticas. |
| 25 | Probar lectura por voz (Web Speech API) | **Implementado / Disponible** | Controles "Leer pantalla actual" y "Detener" integrados; audio requiere altavoces reales. |
| 26 | Cerrar sesión | **Aprobado** | Retorno limpio a Login (`/`) y restauración del título. |
