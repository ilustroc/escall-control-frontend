# ESCALL CONTROL — GUIONES Y PLAN DE PRUEBAS DE USABILIDAD (IHM)
**Curso:** Interacción Hombre-Máquina (IHM) — UTP  
**Versión:** 1.0 · Noviembre de 2026  
**Objetivo de Evaluación:** Medir la efectividad, eficiencia y satisfacción percibida en las tareas clave del sistema mediante observación directa y métricas cuantitativas.

---

## 1. Metodología de Evaluación

Las pruebas deben realizarse con usuarios representativos (o evaluadores docentes) siguiendo la metodología de **Pruebas de Usabilidad Moderadas**:
- **Protocolo Think-Aloud (Pensamiento en voz alta):** El participante verbaliza sus dudas, expectativas y razonamientos mientras interactúa con la interfaz.
- **Sin asistencia previa:** El evaluador no debe intervenir salvo bloqueo total del participante.
- **Métricas a registrar por tarea:**
  1. **Tasa de Éxito:** Si la tarea se completó de manera autónoma (Éxito completo, Éxito con dificultad, Fallo).
  2. **Tiempo en Tarea (Time on Task):** Segundos transcurridos desde la lectura de la instrucción hasta el cumplimiento.
  3. **Número de Errores / Clics Perdidos:** Clics en elementos no interactivos o retrocesos innecesarios.
  4. **Dificultad Percibida (Single Ease Question - SEQ):** Escala de 1 («Muy Difícil») a 5 («Muy Fácil»).

---

## 2. Guiones de Prueba Paso a Paso

### 2.1 Tarea 1 (Flujo A — Supervisor): Detección y Auditoría de Clientes Sin Gestión
- **Perfil sugerido:** Supervisor Operativo (`supervisor@escall.pe`).
- **Escenario:** Como supervisor de cobranzas del turno mañana, necesitas identificar qué clientes asignados a tu cartera aún no han recibido ninguna llamada en el periodo activo y revisar a qué asesor están asignados.
- **Instrucción para el participante:**  
  *«Ingresa al Dashboard, localiza el indicador de clientes desatendidos, accede a la lista filtrada de clientes sin gestión, selecciona al primer cliente de la lista y revisa quién es su asesor asignado y cuánto debe. Luego, regresa al listado conservando el filtro.»*
- **Recorrido óptimo (Golden Path):**
  1. En `/dashboard`, visualizar la tarjeta KPI *"Clientes Sin Gestión"*.
  2. Hacer clic en la tarjeta (enlace drill-down directo).
  3. En `/clientes`, verificar el banner rosado indicando el filtro activo de clientes sin gestión.
  4. Hacer clic en la fila del primer cliente para ingresar a su ficha unificada (`/clientes/:id`).
  5. Identificar el nombre del asesor y el monto de deuda total.
  6. Hacer clic en el botón *"Volver a la Lista Anterior"*.
- **Criterio de éxito:** Completar el recorrido en menos de 45 segundos sin perder el contexto de filtrado.

---

### 2.2 Tarea 2: Consulta 360° de Gestiones, Promesas y Pagos de un Deudor
- **Perfil sugerido:** Supervisor o Analista.
- **Escenario:** Un cliente se comunica indicando que ya tiene un acuerdo de pago y que ayer realizó un depósito bancario. Necesitas auditar todo su historial consolidado.
- **Instrucción para el participante:**  
  *«Desde el módulo de Clientes, busca por DNI al cliente 'Carlos Enrique Quispe', abre su ficha 360°, verifica cuántas gestiones telefónicas registra, si tiene una promesa de pago acordada y si existe algún abono bancario registrado.»*
- **Recorrido óptimo:**
  1. Ir a `/clientes`.
  2. Escribir el nombre o DNI en el buscador de la tabla.
  3. Ingresar a la ficha del cliente haciendo clic en la fila o en el icono de vista 360°.
  4. Navegar entre las pestañas *"Gestiones Cronológicas"*, *"Promesas de Pago"* y *"Pagos Registrados"*.
- **Criterio de éxito:** Localizar las 3 entidades relacionadas en menos de 35 segundos.

---

### 2.3 Tarea 3 (Flujo B — Analista): Asistente de Importación y Detección de Errores (Wizard)
- **Perfil sugerido:** Analista de Cobranzas (`analista@escall.pe`).
- **Escenario:** Tienes un archivo de asignaciones con inconsistencias de formato descargado de un sistema externo. Debes someterlo a validación en staging, localizar las filas observadas y descargar el informe de incidencias.
- **Instrucción para el participante:**  
  *«Ingresa al módulo de Cargas, selecciona el tipo 'Asignaciones', utiliza la opción 'Cargar Ejemplo con Errores', avanza a la validación, identifica qué error tiene la fila 3 y descarga la bitácora de observaciones en formato CSV.»*
- **Recorrido óptimo:**
  1. En `/cargas`, confirmar tipo *Asignaciones* y periodo *202611*.
  2. En el Paso 2, presionar el botón de prueba *«Cargar Ejemplo con Errores»*.
  3. En el Paso 3, revisar la previsualización de cabeceras y presionar *«Validar Reglas de Negocio»*.
  4. En el Paso 4, constatar el contador de filas observadas y leer el error de la fila 3 en la tabla de incidencias.
  5. Presionar el botón *«Descargar Observaciones (CSV)»*.
- **Criterio de éxito:** El usuario localiza la causa exacta del error y genera el CSV en menos de 60 segundos sin que la base se contamine con datos erróneos.

---

### 2.4 Tarea 4 (Flujo D — Administrador / Analista / Supervisor): Generación y Exportación de Reportes
- **Perfil sugerido:** Administrador, Analista o Supervisor.
- **Escenario:** La administración solicita el resumen ejecutivo de indicadores de cobranza para la Cartera A.
- **Instrucción para el participante:**  
  *«Dirígete a Reportes, filtra la información para la 'Cartera A — Banca Consumo & Tarjetas', selecciona el tipo 'Resumen Ejecutivo', inspecciona la previsualización en pantalla y descarga el archivo CSV correspondiente.»*
- **Recorrido óptimo:**
  1. Ir a `/reportes`.
  2. En la barra de filtros, seleccionar *Cartera A*.
  3. Constatar que la previsualización actualice los totales numéricos.
  4. Presionar el botón *«Descargar en CSV»*.
- **Criterio de éxito:** Comprobar que los indicadores descargados coincidan exactamente con la vista filtrada en menos de 30 segundos.

---

### 2.5 Tarea 5 (Flujo F — Asesor): Consulta y Aislamiento de Cartera Individual
- **Perfil sugerido:** Asesor de Cobranzas (`asesor@escall.pe`).
- **Escenario:** Como asesora de cobranzas (`Ana Mendoza Chávez`), necesitas consultar tus clientes asignados, filtrar los desatendidos y revisar tus promesas de pago sin acceder a información de otros asesores.
- **Instrucción para el participante:**  
  *«Ingresa como Asesor, revisa tu Dashboard personal, accede a 'Mis Clientes', filtra aquellos en estado 'Sin Gestión', ingresa a la ficha 360° de uno de ellos y comprueba que en 'Mis Gestiones' y 'Mis Promesas' solo se muestran datos de tu gestión.»*
- **Recorrido óptimo:**
  1. Cambiar a rol *Asesor* desde el selector superior o login.
  2. Verificar en el `/dashboard` los 8 KPIs individuales y la evolución diaria de productividad.
  3. Navegar a `/clientes` y constatar que el selector de asesor se encuentra fijo en tu cartera.
  4. Filtrar por *«Sin Gestión»* y abrir la Ficha 360° de un deudor asignado.
  5. Ir a `/promesas` y constatar que solo figuran compromisos generados por tu usuario (`ASE-001`).
- **Criterio de éxito:** Navegar entre las vistas individuales y verificar el aislamiento en menos de 40 segundos.

---

## 3. Matriz de Registro y Medición de Resultados

| Participante | Rol / Perfil | Tarea Evaluada | Éxito (1-3) | Tiempo (seg) | Errores cometidos | Dificultad SEQ (1-5) | Comentarios / Dudas expresadas |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| *Ej. Docente 1* | Supervisor | Tarea 1 (Sin Gestión) | | | | | |
| *Ej. Docente 1* | Supervisor | Tarea 2 (Ficha 360°) | | | | | |
| *Ej. Docente 2* | Analista | Tarea 3 (Wizard Carga) | | | | | |
| *Ej. Docente 2* | Administrador | Tarea 4 (Reporte) | | | | | |
| *Ej. Docente 3* | Asesor | Tarea 5 (Aislamiento Cartera) | | | | | |

*Escala de Éxito:* **1:** Éxito autónomo sin dudas · **2:** Éxito con vacilación menor · **3:** Fallo o abandono.  
*Escala SEQ:* **1:** Muy difícil · **2:** Difícil · **3:** Neutral · **4:** Fácil · **5:** Muy fácil e intuitivo.
