# ESCALL CONTROL — CHECKLIST DE PROGRESO Y CUMPLIMIENTO POR FASES
**Proyecto Académico:** Interacción Hombre-Máquina (IHM) — UTP  
**Versión:** 1.0 · Noviembre de 2026  

---

## Estado Global de Cumplimiento

| Fase | Alcance | Estado | Evidencia y Validación |
| :--- | :--- | :---: | :--- |
| **Fase 0** | Diagnóstico técnico, dependencias y arquitectura base. | **IMPLEMENTADO** | Stack React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide + Recharts + PapaParse configurado y compilando limpiamente (`npm run build`). |
| **Fase 1** | Experiencia base: Design System, Layout, Roles, Login y Dashboard. | **IMPLEMENTADO** | Paleta corporativa `#102A43` y `#2563EB`, navegación lateral agrupada, selector rápido de perfiles demo, KPIs reales con tooltips y gráficos interactivos. |
| **Fase 2** | Flujos prioritarios: Clientes 360°, Asesores, Gestiones, Promesas, Pagos y Alertas. | **IMPLEMENTADO** | Flujo A (Sin Gestión -> Ficha 360°), Flujo C (Alertas -> PDP Vencidas -> Cliente), Ficha unificada `/clientes/:id` con historial cronológico. |
| **Fase 3** | Asistente de importación (Wizard), calidad de datos y reportes. | **IMPLEMENTADO** | Flujo B (Wizard en 6 pasos, detección de errores fila/columna, descarga de observaciones), Flujo D (Previsualización y exportación CSV de reportes). |
| **Fase 4** | Calidad, accesibilidad WCAG 2.2 AA, responsive y pruebas automáticas. | **IMPLEMENTADO** | 10 pruebas unitarias con Vitest aprobadas (indicadores, validación CSV y persistencia), guiones de usabilidad documentados en `docs/`. |

---

## Detalle Específico por Módulo y Pantalla

### 1. Inicio y Autenticación
- [x] **Página de Inicio (`/`):** Explicación clara de la herramienta interna corporativa, propósito de centralización y comparativo visual AS-IS vs TO-BE. *(Implementado)*
- [x] **Inicio de Sesión (`/login`):** Validación en línea, visualización/ocultamiento de contraseña por teclado y botones de acceso rápido para los 4 roles. *(Implementado)*
- [x] **Control de Autorización (`ProtectedRoute`):** Pantalla amigable de acceso restringido con alternativa de retorno al Dashboard para rutas denegadas por perfil. *(Implementado)*

### 2. Panel Principal y Monitoreo
- [x] **Dashboard General (`/dashboard`):** 8 KPIs prioritarios calculados con fórmulas del Anexo B, gráfico de evolución por tramo horario (Área), composición de contacto (Donut CD/CI/NC) y barras comparativas por cartera. *(Implementado)*
- [x] **Monitor Operativo (`/monitor`):** Vista de la jornada intradiaria, desglose horario de llamadas y clientes únicos, tabla de auditoría con estados de efectividad y aviso honesto de corte manual en staging. *(Implementado)*
- [x] **Centro de Control (`/centro-control`):** Estado de los 3 pipelines de datos, bitácora de excepciones y botón con lógica real de reprocesamiento en staging para analistas y administradores. *(Implementado)*

### 3. Seguimiento Operativo y Flujo A
- [x] **Rendimiento por Asesor (`/asesores`):** Tabla completa con intensidad, CD/CI/NC, asignados y promesas, ordenable por cualquier columna, buscador, exportación CSV y modal de ficha individual del asesor con enlaces a clientes asignados. *(Implementado)*
- [x] **Gestiones (`/gestiones`):** Bitácora paginada con filtros por fecha, cartera, asesor y tipificación, con acceso directo a la ficha del cliente. *(Implementado)*
- [x] **Directorio de Clientes (`/clientes`):** Buscador multivariable con selector de "Clientes Sin Gestión" (Flujo A) y navegación fluida a `/clientes/:id`. *(Implementado)*
- [x] **Ficha Unificada 360° (`/clientes/:id`):** Cuentas bancarias en soles, saldo capital, mora en días, historial cronológico de llamadas, promesas y pagos conciliados, con botón de retorno preservando filtros. *(Implementado)*

### 4. Compromisos, Pagos y Alertas
- [x] **Promesas de Pago (`/promesas`):** Pestañas por estado (Todas, Vencen Hoy, Vencidas, Cumplidas, Vigentes), montos en soles, abonos vinculados y trazabilidad. *(Implementado)*
- [x] **Registro de Pagos (`/pagos`):** Auditoría de depósitos bancarios, canal (BCP, BBVA, Interbank, BN), conciliación demostrativa y sumatorias de recaudación. *(Implementado)*
- [x] **Centro de Alertas (`/alertas`):** Severidades (Crítica, Advertencia, Informativa), criterios de activación documentados y botón *"Atender Alerta"* que navega con filtros preaplicados (Flujo C). *(Implementado)*

### 5. Wizard de Carga y Reportes (Flujo B & D)
- [x] **Wizard de Ingesta (`/cargas`):**
  - Paso 1: Tipo de datos y periodo contable.
  - Paso 2: Subida de CSV local, descarga de plantilla o carga de archivo demo con errores.
  - Paso 3: Vista previa tabular y mapeo de cabeceras.
  - Paso 4: Validación fila por fila y columna por columna con desglose de causas y botón de descarga de bitácora de observaciones CSV.
  - Paso 5: Confirmación con política idempotente y aislamiento de errores en staging.
  - Paso 6: Resultado con ID de lote y enlace al historial. *(Implementado)*
- [x] **Historial de Cargas (`/historial-cargas`):** Trazabilidad inmutable de lotes, tasas de válidos/observados y descarga de incidencias. *(Implementado)*
- [x] **Generador de Reportes (`/reportes`):** Previsualización en pantalla y exportación de CSV para Resumen Ejecutivo, Gestiones, Promesas, Pagos y Productividad. *(Implementado)*

### 6. Administración y Configuración (Flujo E)
- [x] **Gestión de Usuarios (`/administracion/usuarios`):** Creación, edición de rol y alternancia de estado activo/inactivo con persistencia inmediata en sesión. *(Implementado)*
- [x] **Parámetros del Sistema (`/administracion/parametros`):** Umbrales de intensidad, días de gracia de promesas y etiquetas visibles de corte. *(Implementado)*

---

## Pruebas Técnicas Ejecutadas

- **Build de Producción:** Ejecutado exitosamente con `tsc -b && vite build` (Cero errores de tipado o compilación).
- **Pruebas Unitarias de Fórmulas y Métricas:** 4 pruebas automatizadas con Vitest aprobadas (cobertura, intensidad, divisores cero, formato PEN).
- **Pruebas de Validación de CSV e Idempotencia:** 2 pruebas automatizadas aprobadas (detección de filas observadas y parseo sintáctico).
- **Pruebas de Persistencia y Roles:** 4 pruebas automatizadas aprobadas (usuarios, alternancia de estado, parámetros y claves lógicas).
- **Total de pruebas automatizadas:** **10 / 10 aprobadas (100%)**.
