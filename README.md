# ESCALL Control — Sistema de Monitoreo y Control de Cobranzas

Plataforma web corporativa de gestión, monitoreo y control operacional de cobranzas diseñada para **ESCALL Perú**.

---

## 1. Propósito y Contexto Operativo

En el modelo de operación previo (**AS-IS**), los analistas de ESCALL Perú descargaban reportes diarios de llamadas desde plataformas externas (Gesthor) y realizaban cruces manuales en múltiples hojas de cálculo con asignaciones de cartera y pagos bancarios. Este flujo manual generaba dispersión de versiones, demoras en el cálculo de indicadores y dificultad para auditar a tiempo clientes sin gestión o compromisos de pago vencidos durante la jornada.

**ESCALL Control (TO-BE)** centraliza la operación en un repositorio estructurado con pre-validación en staging, proporciona un asistente de importación (Wizard) con aislamiento de observaciones fila por fila, calcula métricas operativas bajo fórmulas estandarizadas (cobertura, intensidad, contactabilidad CD/CI/NC, cumplimiento de promesas) y ofrece una experiencia adaptada a 4 perfiles operativos con aislamiento estricto de cartera para asesores.

> [!NOTE]
> **Modelo de Datos y Operación:**  
> La plataforma opera en modalidad de importación de lotes con pre-validación de consistencia en staging (240 clientes, 10 asesores, 3 carteras en soles, gestiones y pagos conciliados). Toda la interfaz muestra de forma transparente el corte de datos activo: *"Corte operativo validado al 02/11/2026 01:00 (Staging ESCALL)"*.

---

## 2. Identidad Visual y Paleta Corporativa

ESCALL Control adopta la identidad visual oficial de **ESCALL Perú**:

- **Azul Principal (`#0035C8`):** Botones principales, estados activos, enlaces y series principales de gráficos.
- **Azul Oscuro (`#0022AC`):** Barra lateral (Sidebar), cabeceras y elementos estructurales.
- **Azul de Apoyo (`#0048E5`):** Estados de foco, acentos de interacción y resaltados.
- **Gris Corporativo (`#BCBCBC`):** Bordes secundarios, divisores y barras de desplazamiento.
- **Blanco (`#FFFFFF`):** Contenedores de tarjetas y fondos limpios de lectura.
- **Negro / Texto Oscuro (`#111111`):** Tipografía de títulos y datos de máximo contraste.

---

## 3. Stack Tecnológico

- **Frontend & Lógica:** React 19 + TypeScript + Vite.
- **Estilos & Diseño:** Tailwind CSS v4 con variables de tema corporativo `@theme` y accesibilidad WCAG 2.2 AA.
- **Iconografía:** Lucide React.
- **Gráficos:** Recharts (Áreas horarias, Donut CD/CI/NC, Barras de productividad y carteras).
- **Procesamiento de Archivos:** PapaParse para análisis y validación fila por fila de CSV.
- **Persistencia Local:** `StorageService` con sincronización en `localStorage` y respaldo en memoria.
- **Testing:** Vitest con pruebas unitarias de indicadores matemáticos, validación de archivos e idempotencia.

---

## 4. Instalación y Ejecución

### Requisitos Previos
- **Node.js:** Versión 18 o superior (validado en Node v22).
- **npm:** Versión 9 o superior.

### Pasos para Ejecutar Localmente

```bash
# 1. Posicionarse en la carpeta del proyecto
cd c:\GitHub\escall-control

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación iniciará en:  
👉 **`http://localhost:5173`**

### Otros Comandos

```bash
# Ejecutar suite de pruebas unitarias
npm run test

# Compilación de producción (typecheck + bundle)
npm run build

# Previsualizar el bundle de producción
npm run preview
```

---

## 5. Accesos y Perfiles del Sistema

La plataforma cuenta con accesos preconfigurados para los 4 perfiles del sistema, alternables mediante el selector de perfil en la cabecera:

| Perfil | Correo Electrónico | Contraseña | Alcance y Capacidades |
| :--- | :--- | :--- | :--- |
| **Supervisor** *(Recomendado)* | `supervisor@escall.pe` | `Demo2026*` | Monitoreo de contactabilidad, productividad de asesores, clientes sin gestión, control de promesas y alertas operativas. |
| **Analista** | `analista@escall.pe` | `Demo2026*` | Ingesta de archivos mediante el Wizard en 6 pasos, detección de observaciones fila/columna, descarga de bitácora y reprocesamiento en staging. |
| **Administrador** | `admin@escall.pe` | `Demo2026*` | Control total del sistema: gestión de usuarios, roles, parámetros del sistema e informes ejecutivos consolidados. |
| **Asesor** | `asesor@escall.pe` | `Demo2026*` | Experiencia personalizada e información aislada: Dashboard personal, Mis Clientes, Mis Gestiones, Mis Promesas de Pago y Mis Alertas vinculadas a su cartera asignada (Ana Mendoza Chávez · ASE-001). |

> [!NOTE]
> **Consideración de Aislamiento y Seguridad:**  
> Las restricciones de acceso por rol (en navegación, rutas protegidas `ProtectedRoute`, fijación forzada de `advisorId` en `useFilters` y validación de propiedad en `CustomerDetail`) garantizan el aislamiento operativo en el frontend. Para un despliegue en producción con servidor dedicado, estas reglas deben estar respaldadas por autenticación JWT/OAuth y políticas de Row-Level Security (RLS) en la base de datos relacional.

---

## 6. Módulos y Matriz de Permisos

- **Vistas Generales:**
  - `/`: Portal de acceso corporativo con resumen de características y acceso al sistema.
  - `/login`: Formulario de inicio de sesión con accesos directos por perfil.
- **Módulos Disponibles por Rol:**
  - **Administrador:** Dashboard, Monitor, Centro de control, Asesores, Gestiones, Clientes, Promesas de pago, Pagos, Cargas masivas, Historial de cargas, Alertas, Reportes, Usuarios y Parámetros.
  - **Supervisor:** Dashboard, Monitor, Centro de control, Asesores, Gestiones, Clientes, Promesas de pago, Pagos, Historial de cargas, Alertas y Reportes.
  - **Analista:** Dashboard, Monitor, Centro de control, Asesores, Gestiones, Clientes, Promesas de pago, Pagos, Cargas masivas, Historial de cargas, Alertas y Reportes.
  - **Asesor (Cartera Aislada):**
    - `/dashboard`: **Dashboard** con clientes asignados, gestionados, pendientes de gestión, total de gestiones, cobertura, intensidad, CD/CI/NC, promesas generadas, pagos de cartera y evolución diaria de productividad.
    - `/clientes`: **Mis Clientes** asignados, búsqueda por DNI/nombre, filtros por estado de gestión y Ficha 360° unificada.
    - `/gestiones`: **Mis Gestiones** realizadas, filtros por fecha y tipificación de contacto (CD, CI, NC) con indicadores de productividad individual.
    - `/promesas`: **Mis Promesas de Pago** asociadas a sus llamadas, agrupadas por estado (vigentes, por vencer, vencidas, cumplidas) con montos comprometidos.
    - `/alertas`: **Mis Alertas** específicas (clientes pendientes de gestión, promesas por vencer hoy y promesas vencidas sin pago).
    - *Restricción estricta:* Sin acceso a módulos de configuración, cargas masivas ni información de otros asesores.

---

## 7. Flujos Principales de Operación

### Flujo 1 — Supervisión: Identificar y Auditar Cartera Sin Gestión
1. Ingresa al sistema con perfil **Supervisor**.
2. En el `/dashboard`, visualiza el KPI **«Sin gestión»** (resaltado en rojo).
3. Haz clic en la tarjeta: el sistema abrirá `/clientes` con el filtro *«Sin Gestión»* aplicado y el conteo de clientes desatendidos.
4. Selecciona un deudor de la tabla para abrir su **Ficha 360°** (`/clientes/:id`), con detalle de cuentas adeudadas y ausencia de gestiones.
5. Usa el botón *«Volver»* para regresar a la lista conservando los filtros activos.

### Flujo 2 — Analista: Validación y Carga de Archivos (Wizard)
1. Cambia tu perfil a **Analista** desde la cabecera.
2. Ingresa a **«Carga de archivos»** (`/cargas`).
3. En el Paso 1, selecciona *Asignaciones* y el periodo deseado.
4. En el Paso 2, carga un archivo CSV o selecciona *«Cargar muestra con observaciones»* para verificar la validación.
5. En los pasos 3 y 4, constata cómo el motor detecta inconsistencias (longitud de DNI, montos inválidos, códigos inexistentes) y permite descargar la bitácora de observaciones en CSV.
6. En los pasos 5 y 6, confirma la persistencia de los registros válidos en staging.

### Flujo 3 — Supervisor: Control de Compromisos de Pago
1. Ingresa a **«Alertas»** (`/alertas`).
2. Localiza la alerta *«Promesas de Pago Vencidas Sin Confirmación de Abono»*.
3. Presiona *«Atender Alerta»*: la plataforma abrirá directamente `/promesas?tab=vencida` con los compromisos vencidos filtrados.
4. Haz clic en cualquier registro para auditar el historial de llamadas y deudas del cliente.

### Flujo 4 — Asesor: Operación Individual y Aislamiento
1. Cambia tu perfil a **Asesor** (`asesor@escall.pe`).
2. En el **Dashboard**, revisa tus indicadores individuales y la gráfica de productividad por fecha.
3. En **«Mis Clientes»**, constata que únicamente se visualizan los deudores asignados a tu cartera (`Ana Mendoza Chávez · ASE-001`). Si intentas acceder a la URL de un cliente ajeno, el sistema bloqueará el acceso con la pantalla de *«Acceso Restringido»*.
4. Consulta **«Mis Gestiones»**, **«Mis Promesas»** y **«Mis Alertas»** para dar seguimiento a tus compromisos.

---

## 8. Documentación de Referencia

- [`docs/UX_UI.md`](file:///c:/GitHub/escall-control/docs/UX_UI.md): Sistema de diseño, paleta cromática de ESCALL Perú, heurísticas y responsive.
- [`docs/REGLAS_DE_NEGOCIO.md`](file:///c:/GitHub/escall-control/docs/REGLAS_DE_NEGOCIO.md): Fórmulas de cálculo de KPIs, manejo de denominadores cero y tipificaciones.
- [`docs/PLAN_PRUEBAS_USABILIDAD.md`](file:///c:/GitHub/escall-control/docs/PLAN_PRUEBAS_USABILIDAD.md): Protocolos de prueba de usabilidad y métricas de evaluación.
- [`docs/PROGRESO.md`](file:///c:/GitHub/escall-control/docs/PROGRESO.md): Bitácora de control y registro de entregas.
- [`public/ejemplos/`](file:///c:/GitHub/escall-control/public/ejemplos): Plantillas oficiales y archivos CSV muestra para validación.
