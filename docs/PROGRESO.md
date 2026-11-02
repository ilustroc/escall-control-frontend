# ESCALL CONTROL — CHECKLIST DE PROGRESO Y CUMPLIMIENTO POR FASES
**Sistema:** ESCALL Control · ESCALL Perú  
**Versión:** 1.2 · Noviembre de 2026  

---

## Estado Global de Cumplimiento

| Fase | Alcance | Estado | Evidencia y Validación |
| :--- | :--- | :--- | :--- |
| **Fase 0** | Diagnóstico técnico, dependencias y arquitectura base. | **IMPLEMENTADO** | Stack React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide + Recharts + PapaParse configurado y compilando limpiamente (`npm run build`). |
| **Fase 1** | Experiencia base: Design System, Layout, Roles, Login y Dashboard. | **IMPLEMENTADO** | Paleta corporativa ESCALL Perú (`#0035C8`, `#0022AC`), navegación lateral, selector de perfiles, KPIs con tooltips y gráficos interactivos. |
| **Fase 2** | Flujos prioritarios: Clientes 360°, Asesores, Gestiones, Promesas, Pagos y Alertas. | **IMPLEMENTADO** | Flujo A (Sin Gestión -> Ficha 360°), Flujo C (Alertas -> PDP Vencidas -> Cliente), Ficha unificada `/clientes/:id` con historial cronológico. |
| **Fase 3** | Asistente de importación (Wizard), calidad de datos y reportes. | **IMPLEMENTADO** | Flujo B (Wizard en 6 pasos, detección de errores fila/columna, descarga de observaciones), Flujo D (Previsualización y exportación CSV de reportes). |
| **Fase 4** | Calidad, accesibilidad WCAG 2.2 AA, responsive y pruebas automáticas. | **IMPLEMENTADO** | Pruebas unitarias aprobadas, guiones de usabilidad documentados en `docs/`. |
| **Fase 5** | Unificación de Administrador y Gerencia; Implementación del Rol Asesor con aislamiento estricto. | **IMPLEMENTADO** | Gerencia unificada en Administrador; rol Asesor implementado con Dashboard personal, Mis Clientes, Mis Gestiones, Mis Promesas y Mis Alertas acotadas a su cartera; 19 pruebas con Vitest aprobadas. |
| **Fase 6** | Identidad corporativa oficial de ESCALL Perú y optimización de UX Writing. | **IMPLEMENTADO** | Integración del logotipo oficial de ESCALL Perú (variantes color y blanco), paleta cromática (`#0035C8`, `#0022AC`, `#0048E5`, `#BCBCBC`), depuración total de textos académicos o de demo, y lenguaje directo y operativo en todas las pantallas. |

---

## Detalle Específico por Módulo y Pantalla

### 1. Inicio y Autenticación
- [x] **Página de Inicio (`/`):** Explicación clara de la herramienta interna corporativa, propósito de centralización y comparativo visual AS-IS vs TO-BE con los 4 perfiles definitivos (Administrador, Supervisor, Analista, Asesor). *(Implementado)*
- [x] **Inicio de Sesión (`/login`):** Validación en línea, visualización/ocultamiento de contraseña por teclado y botones de acceso rápido para los 4 roles (incluyendo `asesor@escall.pe` / `Demo2026*`). *(Implementado)*
- [x] **Control de Autorización (`ProtectedRoute` y `AccessDenied`):** Protección estricta de rutas por rol y control de acceso por titularidad en la Ficha 360°. *(Implementado)*

### 2. Panel Principal y Monitoreo
- [x] **Dashboard General (`/dashboard`):** 8 KPIs prioritarios. Se adapta automáticamente para el rol Asesor mostrando sus clientes asignados, gestionados, pendientes, gestiones, cobertura, intensidad, contactabilidad CD/CI/NC, pagos de cartera y gráfico de evolución diaria de productividad. *(Implementado)*
- [x] **Monitor Operativo (`/monitor`):** Vista de la jornada intradiaria (Administrador, Supervisor, Analista). *(Implementado)*
- [x] **Centro de Control (`/centro-control`):** Estado de pipelines de datos y bitácora de excepciones (Administrador, Supervisor, Analista). *(Implementado)*

### 3. Seguimiento Operativo y Flujo A & F
- [x] **Rendimiento por Asesor (`/asesores`):** Matriz de rendimiento intradiario (Administrador, Supervisor, Analista). *(Implementado)*
- [x] **Gestiones (`/gestiones`):** Bitácora paginada. Para Asesor, muestra «Mis Gestiones» con indicadores de productividad individual y filtros por fecha y resultado de contacto. *(Implementado)*
- [x] **Directorio de Clientes (`/clientes`):** Buscador multivariable. Para Asesor, muestra «Mis Clientes» aislados a su cartera (`adv-01`). *(Implementado)*
- [x] **Ficha Unificada 360° (`/clientes/:id`):** Historial cronológico de deudor. Aislamiento estricto: deniega acceso a clientes ajenos si se ingresa como Asesor. *(Implementado)*

### 4. Compromisos, Pagos y Alertas
- [x] **Promesas de Pago (`/promesas`):** Pestañas por estado y montos en soles. Para Asesor, muestra «Mis Promesas de Pago» asociadas a sus gestiones. *(Implementado)*
- [x] **Registro de Pagos (`/pagos`):** Auditoría de depósitos bancarios y conciliación demostrativa (Administrador, Supervisor, Analista). *(Implementado)*
- [x] **Centro de Alertas (`/alertas`):** Severidades y botón *"Atender Alerta"*. Para Asesor, muestra «Mis Alertas» (clientes pendientes de gestión, promesas por vencer y vencidas sin abono). *(Implementado)*

### 5. Wizard de Carga y Reportes (Flujo B & D)
- [x] **Wizard de Ingesta (`/cargas`):** Asistente en 6 pasos con validación y staging (Administrador, Analista). *(Implementado)*
- [x] **Historial de Cargas (`/historial-cargas`):** Trazabilidad inmutable de lotes (Administrador, Supervisor, Analista). *(Implementado)*
- [x] **Generador de Reportes (`/reportes`):** Exportación CSV de reportes ejecutivos e indicadores agregados (Administrador, Supervisor, Analista). *(Implementado)*

### 6. Administración y Configuración (Flujo E)
- [x] **Gestión de Usuarios (`/administracion/usuarios`):** Creación y asignación de los 4 roles definitivos con selección de asesor ficticio para rol Asesor. *(Implementado)*
- [x] **Parámetros del Sistema (`/administracion/parametros`):** Umbrales de intensidad, días de gracia y corte manual (Administrador). *(Implementado)*

---

## Pruebas Técnicas Ejecutadas

- **Build de Producción:** Ejecutado exitosamente con `tsc -b && vite build` (Cero errores de tipado o compilación).
- **Pruebas Unitarias de Fórmulas y Métricas:** 4 pruebas automatizadas con Vitest aprobadas (cobertura, intensidad, divisores cero, formato PEN).
- **Pruebas de Validación de CSV e Idempotencia:** 2 pruebas automatizadas aprobadas (detección de filas observadas y parseo sintáctico).
- **Pruebas de Persistencia, Roles y Migración:** 5 pruebas automatizadas aprobadas (usuarios, alternancia de estado, parámetros y migración controlada de rol gerencia).
- **Pruebas de Acceso y Aislamiento del Asesor:** 8 pruebas automatizadas aprobadas (aislamiento de clientes, gestiones, promesas, pagos, KPIs individuales y matriz de autorización).
- **Total de pruebas automatizadas:** **19 / 19 aprobadas (100%)**.
