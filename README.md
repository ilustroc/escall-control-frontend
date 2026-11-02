# ESCALL Control — Sistema Web CRM para Monitoreo y Control de Cobranzas

Plataforma web de monitoreo y control operacional de gestiones de cobranza diseñada para **ESCALL Perú**, desarrollada como proyecto de aplicación para el curso de **Interacción Hombre-Máquina (IHM)** de la Universidad Tecnológica del Perú (UTP).

---

## 1. Propósito y Contexto del Proyecto

En el escenario previo (**AS-IS**), los analistas de ESCALL Perú descargaban diariamente reportes de llamadas desde una plataforma externa (Gesthor), realizaban homologaciones y cruces manuales en múltiples archivos de Excel con asignaciones y pagos bancarios. Este proceso manual generaba retrasos en la entrega de indicadores, riesgo de errores en fórmulas, dependencia del criterio del analista y dificultad para detectar a tiempo clientes desatendidos o promesas de pago vencidas durante la jornada.

**ESCALL Control (TO-BE)** centraliza la información en un repositorio estructurado con pre-validación en staging, proporciona un asistente de importación (Wizard) con aislamiento de filas observadas, calcula indicadores operativos y ejecutivos transparentes (cobertura, intensidad, contactabilidad CD/CI/NC, cumplimiento de promesas) y ofrece una experiencia de usuario consistente, accesible y adaptable a 4 perfiles de trabajo.

> [!NOTE]
> **Delimitación de Alcance y Honestidad de Datos:**  
> Esta versión académica **no** sustituye la telefonía de los asesores y **no** dispone de conexión directa en tiempo real con Gesthor. Opera con una base de datos demostrativa coherente (240 clientes peruanos, 10 asesores, 3 carteras en soles, llamadas y pagos) y un asistente de importaciones asistidas. En toda la interfaz se muestra de manera transparente la procedencia del dato: *"Corte manual validado al 02/11/2026 01:00 (Staging Demostrativo)"*.

---

## 2. Stack Tecnológico

- **Frontend & Lógica:** React 19 + TypeScript + Vite.
- **Estilos & Diseño:** Tailwind CSS v4 con paleta B2B accesible (WCAG 2.2 AA).
- **Iconografía:** Lucide React.
- **Gráficos Interactivos:** Recharts (Áreas horarias, Donut de contacto CD/CI/NC, Barras por cartera).
- **Procesamiento de Archivos:** PapaParse para análisis y validación fila por fila de CSV.
- **Persistencia Local:** `StorageService` con sincronización en `localStorage` y respaldo en memoria, con función de restablecimiento a valores iniciales de prueba en 1 clic.
- **Testing:** Vitest con pruebas unitarias de indicadores matemáticos, validación de archivos e idempotencia.

---

## 3. Instalación y Comandos de Ejecución

### Requisitos Previos
- **Node.js:** Versión 18 o superior (validado en Node v22.18).
- **npm:** Versión 9 o superior (validado en npm v11.16).

### Pasos para Ejecutar Localmente

```bash
# 1. Clonar o posicionarse en la carpeta del proyecto
cd c:\GitHub\escall-control

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev
```

La aplicación quedará disponible en:  
👉 **`http://localhost:5173`** (o el puerto indicado en la consola).

### Otros Comandos Útiles

```bash
# Ejecutar la suite de pruebas unitarias y de reglas de negocio
npm run test

# Compilar para producción (typecheck + bundle optimizado)
npm run build

# Previsualizar el bundle de producción
npm run preview
```

---

## 4. Usuarios y Credenciales de Demostración

La plataforma cuenta con **cuentas demostrativas preconfiguradas** para los 4 perfiles requeridos. Además, en la cabecera superior existe una barra con botones de **«Rol Demo»** que permite alternar inmediatamente entre perfiles durante una demostración o evaluación docente:

| Perfil | Correo Electrónico | Contraseña | Propósito y Capacidades |
| :--- | :--- | :--- | :--- |
| **Supervisor** *(Recomendado)* | `supervisor@escall.pe` | `Demo2026*` | Monitoreo de contactabilidad, rendimientos de asesores, clientes sin gestión, control de promesas y alertas operativas. |
| **Analista** | `analista@escall.pe` | `Demo2026*` | Ingesta de archivos mediante el Wizard en 6 pasos, detección de errores fila/columna, descarga de bitácora y reprocesamiento en staging. |
| **Administrador** | `admin@escall.pe` | `Demo2026*` | Control total del sistema: gestión de usuarios, roles, parámetros y acceso a todos los reportes e indicadores ejecutivos previamente disponibles para Gerencia. |
| **Asesor** | `asesor@escall.pe` | `Demo2026*` | Experiencia personalizada e información aislada: Dashboard personal, Mis Clientes, Mis Gestiones, Mis Promesas de Pago y Mis Alertas vinculadas a su cartera asignada (Ana Mendoza Chávez · ASE-001). |

> [!NOTE]
> **Aviso sobre Aislamiento de Información y Seguridad Demostrativa:**  
> En esta versión prototipo con almacenamiento local (`localStorage`), las restricciones por rol (en navegación, rutas `ProtectedRoute`, bloqueo en `useFilters`, validación de pertenencia en `CustomerDetail` y consultas filtradas por `advisorId`) garantizan que el Asesor no pueda consultar información ajena mediante la interfaz, rutas URL o parámetros. **Sin embargo, estas restricciones no constituyen seguridad de producción**. En una implementación empresarial final con backend, la seguridad debe ser forzada en el servidor mediante autenticación JWT/OAuth, sesiones HTTP seguras y políticas de Row-Level Security (RLS) en la base de datos relacional.

---

## 5. Mapa de Navegación y Matriz de Permisos por Rol

- **Públicas:**
  - `/`: Inicio institucional con justificación AS-IS vs. TO-BE y llamado al ingreso.
  - `/login`: Formulario de acceso accesible con botones de carga rápida por perfil.
- **Módulos Disponibles por Rol:**
  - **Administrador:** Acceso completo a todos los módulos: Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Cargas, Historial, Alertas, Reportes, Usuarios y Parámetros.
  - **Supervisor:** Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Historial, Alertas y Reportes.
  - **Analista:** Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Cargas masivas, Historial, Alertas y Reportes.
  - **Asesor (Experiencia Personalizada e Información Aislada):**
    - `/dashboard`: **Dashboard personal** con clientes asignados, gestionados, pendientes de gestión, total de gestiones, cobertura, intensidad, CD/CI/NC, promesas generadas, pagos de cartera y evolución diaria de productividad.
    - `/clientes`: **Mis Clientes** asignados, búsqueda por DNI/nombre, filtros por estado de gestión y acceso a Ficha 360° unificada (restringida a sus deudores asignados).
    - `/gestiones`: **Mis Gestiones** realizadas, filtros por fecha y resultado de contacto (CD, CI, NC) e indicadores de productividad individual.
    - `/promesas`: **Mis Promesas de Pago** asociadas a sus llamadas, agrupadas por estado (vigentes, próximas a vencer, vencidas, cumplidas) con montos comprometidos.
    - `/alertas`: **Mis Alertas** específicas (clientes pendientes de gestión, promesas por vencer hoy y promesas vencidas sin pago).
    - *Restricción estricta:* Sin acceso a otros asesores, cargas masivas, reportes generales ni administración.

---

## 6. Guía de Evaluación para el Docente (Flujos Evaluables)

Para verificar el cumplimiento de los requerimientos de usabilidad de la cátedra de IHM, se sugiere seguir estos 5 flujos de prueba:

### Flujo A — Supervisor: Identificar y Auditar Clientes Sin Gestión
1. Ingresa al sistema como **Supervisor** (haz clic en el botón *«Supervisor»* en la cabecera o en el login).
2. En el `/dashboard`, observa la tarjeta **«Clientes Sin Gestión»** (resaltada en color rojo).
3. Haz clic directamente sobre la tarjeta: el sistema te llevará al directorio `/clientes` con el filtro *«Sin Gestión (Desatendidos)»* ya aplicado y un banner informativo visible.
4. Selecciona a cualquier cliente de la tabla: se abrirá su **Ficha 360°** (`/clientes/:id`) donde podrás ver a qué asesor está asignado, qué cuentas adeuda y la ausencia de contactos.
5. Haz clic en el botón *«Volver a la Lista Anterior»*: regresarás al directorio conservando el filtro activo.

### Flujo B — Analista: Importar Archivo con Errores y Aislar Incidencias (Wizard)
1. Cambia tu perfil a **Analista** desde el selector superior de la cabecera.
2. Ingresa a **«Carga de Información»** (`/cargas`).
3. En el Paso 1, selecciona *Asignaciones* y periodo *202611*.
4. En el Paso 2, presiona el botón demostrativo *«Cargar Ejemplo con Errores»*.
5. En el Paso 3, inspecciona la previsualización de columnas y presiona *«Validar Reglas de Negocio»*.
6. En el Paso 4, constata cómo el motor de validación detecta las filas observadas (DNI con longitud menor a 8 dígitos, montos no numéricos y códigos inexistentes).
7. Presiona el botón *«Descargar Observaciones (CSV)»* para guardar la bitácora de corrección.
8. Avanza al Paso 5 y 6 para confirmar la persistencia de únicamente las filas válidas en staging.

### Flujo C — Supervisor: Control de Promesas Vencidas desde Alertas
1. Ingresa a **«Centro de Alertas»** (`/alertas`).
2. Localiza la alerta crítica o de advertencia *«Promesas de Pago Vencidas Sin Confirmación de Abono»*.
3. Presiona el botón *«Atender Alerta»*: la plataforma te dirigirá automáticamente a `/promesas?tab=vencida` con los compromisos expirados filtrados.
4. Haz clic en la fila de una promesa para ingresar directamente a la ficha del cliente y auditar sus gestiones previas.

### Flujo D — Analista o Supervisor: Generar y Exportar Reportes Coherentes
1. Ingresa a **«Generador de Reportes»** (`/reportes`).
2. En la barra de filtros superior, selecciona una cartera específica (ej. *Cartera A — Banca Consumo & Tarjetas*).
3. Selecciona el tipo de reporte *«Resumen Ejecutivo»*.
4. Verifica en la previsualización interactiva cómo los totales de clientes, gestiones y recaudación se recalculan en tiempo real.
5. Presiona el botón *«Descargar en CSV»* y comprueba que el archivo descargado coincide con los datos observados en pantalla.

### Flujo E — Administrador: Modificar Usuarios y Parámetros
1. Cambia tu perfil a **Administrador** desde la cabecera.
2. Ingresa a **«Usuarios & Permisos»** (`/administracion/usuarios`).
3. Desactiva o cambia el rol de un usuario ficticio y constata cómo se actualiza el estado.
4. Ingresa a **«Parámetros del Sistema»** (`/administracion/parametros`), modifica la meta de cobertura o la etiqueta del corte y guarda los cambios con retroalimentación inmediata.
5. Accede al generador de reportes (`/reportes`) para constatar el acceso unificado a los informes ejecutivos.

### Flujo F — Asesor: Gestión Personalizada y Aislamiento de Cartera
1. Cambia tu perfil a **Asesor** (`asesor@escall.pe` / `Demo2026*`).
2. En el **Dashboard Personal** (`/dashboard`), revisa tus 8 indicadores individuales (clientes asignados, gestionados, pendientes, gestiones, cobertura, intensidad, contactabilidad y pagos de cartera).
3. Inspecciona el gráfico de **Evolución Diaria de Productividad** para contrastar gestiones, contactos efectivos (CD) y promesas generadas.
4. Ingresa a **«Mis Clientes»** (`/clientes`) y constata que solo aparecen los clientes de tu cartera (`Ana Mendoza Chávez · ASE-001`). Prueba buscar por DNI o filtrar por *«Sin Gestión»*.
5. Abre la **Ficha 360°** de uno de tus clientes asignados. Si intentas escribir en la URL el ID de un cliente asignado a otro asesor, el sistema bloqueará el acceso mostrando la pantalla de *«Acceso Restringido»*.
6. Ingresa a **«Mis Gestiones»** (`/gestiones`), verifica los indicadores de productividad en la parte superior y filtra por resultado de contacto (CD, CI, NC) o fecha.
7. Ingresa a **«Mis Promesas de Pago»** (`/promesas`) para auditar tus compromisos vigentes, próximos a vencer o cumplidos.
8. Ingresa a **«Mis Alertas»** (`/alertas`) y atiende directamente tus clientes desatendidos o promesas por vencer.

---

## 7. Documentación Adicional en la Carpeta `docs/`

- [`docs/UX_UI.md`](file:///c:/GitHub/escall-control/docs/UX_UI.md): Sistema de diseño, paleta cromática, heurísticas de usabilidad aplicadas, accesibilidad WCAG 2.2 AA y comportamiento responsive.
- [`docs/REGLAS_DE_NEGOCIO.md`](file:///c:/GitHub/escall-control/docs/REGLAS_DE_NEGOCIO.md): Fórmulas matemáticas detalladas, manejo de denominadores cero, clasificación de tipificaciones y reglas hipotéticas.
- [`docs/PLAN_PRUEBAS_USABILIDAD.md`](file:///c:/GitHub/escall-control/docs/PLAN_PRUEBAS_USABILIDAD.md): Guiones paso a paso para pruebas con evaluadores, tabla de métricas (tasa de éxito, tiempo en tarea, escala SEQ 1-5).
- [`docs/PROGRESO.md`](file:///c:/GitHub/escall-control/docs/PROGRESO.md): Lista de verificación de entrega por fases con estado de implementación y pruebas ejecutadas.
- [`public/ejemplos/`](file:///c:/GitHub/escall-control/public/ejemplos): Plantillas CSV oficiales y archivos de prueba válidos y con errores listos para descargar o probar.

---

## 8. Funcionalidades Pendientes y Trabajo Futuro

Para transparencia y rigor académico, se declaran los siguientes aspectos delimitados para fases posteriores:
1. **Conector REST API / ETL con Gesthor:** Requiere credenciales, permisos y endpoints formales del proveedor externo para sustituir la ingesta manual por sincronización periódica automatizada.
2. **Telefonía CTI y WebRTC:** Integración con conmutadores Asterisk / Vicidial para marcado automático y grabación de llamadas en vivo.
3. **Módulo de conciliación bancaria automatizada:** Integración directa con extractos bancarios en formato MT940 / camt.053 de los bancos peruanos.
