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
| **Administrador** | `admin@escall.pe` | `Demo2026*` | Control total del sistema: gestión de usuarios, roles, activación/desactivación de accesos y configuración de parámetros. |
| **Gerencia** | `gerencia@escall.pe` | `Demo2026*` | Consulta agregada de KPIs, evolución de cobertura y descarga de informes ejecutivos (sin permisos de edición). |

---

## 5. Mapa de Navegación y Rutas del Sistema

- **Públicas:**
  - `/`: Inicio institucional con justificación AS-IS vs. TO-BE y llamado al ingreso.
  - `/login`: Formulario de acceso accesible con botones de carga rápida por perfil.
- **Módulo Resumen:**
  - `/dashboard`: Panel general con 8 KPIs, evolución por hora, composición CD/CI/NC y filtros interactivos.
  - `/monitor`: Monitoreo horario intradiario y tabla de efectividad de contacto.
  - `/centro-control`: Estado de pipelines de datos, lotes y botón de reprocesamiento.
- **Módulo Seguimiento:**
  - `/asesores`: Matriz de rendimiento por asesor, intensidad, comparativos y ficha modal individual.
  - `/gestiones`: Bitácora paginada de llamadas con filtros por tipificación y canal.
  - `/clientes`: Directorio y buscador de clientes con filtro crítico de «Clientes Sin Gestión».
  - `/clientes/:id`: Ficha unificada 360° del deudor (cuentas, gestiones cronológicas, PDP y pagos).
  - `/promesas`: Control de promesas de pago agrupadas por pestañas de estado (vencen hoy, vencidas, cumplidas).
  - `/pagos`: Registro y conciliación demostrativa de abonos bancarios (BCP, BBVA, Interbank, BN).
  - `/alertas`: Centro de notificaciones con severidades y botón para atender desviaciones con filtros aplicados.
- **Módulo Datos y Reportes:**
  - `/cargas`: Asistente de importación (Wizard) en 6 pasos con previsualización y validación estricta.
  - `/historial-cargas`: Trazabilidad inmutable de lotes cargados y descarga de incidencias.
  - `/reportes`: Generador de reportes con previsualización en pantalla y exportación en formato CSV.
- **Módulo Administración (Solo Administrador):**
  - `/administracion/usuarios`: Alta, edición y desactivación de usuarios con persistencia inmediata.
  - `/administracion/parametros`: Umbrales de baja intensidad, días de gracia para PDP y etiquetas de corte.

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
