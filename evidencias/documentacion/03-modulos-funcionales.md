# 03 — Módulos Funcionales y Flujos de Interacción

## 1. Matriz de módulos implementados
| Grupo | Módulo | Ruta | Roles con acceso visual | Funcionalidad principal |
| :--- | :--- | :--- | :--- | :--- |
| General | Dashboard | `/dashboard` | Todos | Saludo, filtros, modo demostrativo explícito, 8 KPIs, 3 gráficos, últimas gestiones. |
| General | Centro de control | `/centro-control` | Admin, Supervisor, Analista | Estado CRM simulado, historial de sincronizaciones, filtros, reintento demo. |
| General | Rendimiento asesores | `/rendimiento-asesores` | Admin, Supervisor, Analista | Comparativa, gráfico de barras, tendencia temporal, detalle individual. |
| Operaciones | Gestiones | `/gestiones` | Todos | Consulta CRM solo lectura, filtros múltiples, ordenamiento, paginación, CSV, modal detalle. |
| Operaciones | Clientes 360° | `/clientes` | Todos (Asesor: solo asignados) | Buscador por DNI/nombre, tabla múltiple, Ficha 360° en 7 pestañas, Clipboard API. |
| Operaciones | Promesas de pago | `/promesas-pago` | Todos | KPIs de estado, filtros, tabla, detalle y salto directo a Ficha 360°. |
| Operaciones | Pagos | `/pagos` | Todos | Diferenciación Registrado/Conciliado/Observado, detalle, constancia PDF local. |
| Operaciones | Alertas | `/alertas` | Todos | Alerts API mock, prioridades, reconocimiento sincronizado y navegación al módulo. |
| Operaciones | Notificaciones | `/notificaciones` | Todos | Campana en header + Web Notifications API real + prueba + preferencias. |
| Datos y Reportes | Carga de datos | `/carga-datos` | Admin, Analista | Drag & drop CSV/XLSX real, validación estructural, duplicados, vista previa. |
| Datos y Reportes | Historial importaciones | `/historial-importaciones` | Admin, Supervisor, Analista | Trazabilidad de cargas, inspector de errores, descarga de observaciones CSV. |
| Datos y Reportes | Reportes | `/reportes` | Admin, Supervisor, Analista | 8 tipos de reporte, vista previa sincronizada con exportación CSV y PDF local. |
| Administración | Usuarios | `/usuarios` | Admin | CRUD demostrativo, activación/desactivación sin borrado destructivo, auditoría. |
| Administración | Parámetros | `/parametros-sistema` | Admin | 7 pestañas de configuración con marcado de reglas pendientes de negocio. |
| Administración | Plantillas documentales | `/plantillas-documentales` | Admin, Supervisor | Carga `.docx`, detección de variables, versiones, generación DOCX/PDF + vista previa. |
| Administración | Historial documental | `/historial-documental` | Admin, Supervisor, Analista | Auditoría diferenciando Motor local vs iLovePDF, descarga y reintento. |
| Administración | Integraciones API | `/integraciones-api` | Admin | 7 tarjetas con estado real comprobable y botones de prueba en vivo. |
| Cuenta | Mi perfil / Preferencias | `/mi-perfil`, `/preferencias` | Todos | Resumen de rol, permisos estructurales, accesibilidad y síntesis de voz. |

## 2. Flujo de Autenticación y Cambio de Perfil

```mermaid
flowchart TD
    A["Pantalla Login (/)"] --> B["Ingreso de credenciales o botón de perfil demo"]
    B --> C{"Validación de formulario"}
    C -- "Inválido" --> D["Mensaje accesible + foco al campo con error"]
    C -- "Válido" --> E["demoLogin() verifica cuenta demostrativa"]
    E -- "Rechazado" --> F["Alerta de error sin revelar detalles sensibles"]
    E -- "Autorizado" --> G["Carga sesión + Sidebar filtrado por rol"]
    G --> H["Dashboard (/dashboard)"]
```

## 3. Flujo de Búsqueda y Ficha 360° del Cliente

```mermaid
flowchart TD
    S["Buscador Global o Módulo Clientes"] --> Q["Ingreso de DNI o Nombres/Apellidos"]
    Q --> F["Filtro de alcance: si rol=Asesor solo cartera asignada"]
    F --> R{"Cantidad de coincidencias"}
    R -- "0 coincidencias" --> E["Estado vacío orientativo"]
    R -- "1 coincidencia" --> D["Apertura directa Ficha 360° (/clientes/:id)"]
    R -- "2+ coincidencias" --> T["Tabla de resultados seleccionable"]
    T --> D
    D --> P["7 Pestañas: Resumen, Operaciones, Teléfonos, Gestiones, Promesas, Pagos, Documentos"]
```
