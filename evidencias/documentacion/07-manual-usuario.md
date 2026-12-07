# 07 — Manual de Usuario (ESCALL Control)

## 1. Inicio de sesión y perfiles
1. Abra `http://127.0.0.1:5174/`.
2. Ingrese su correo corporativo y contraseña en el formulario de acceso.
   - Cuentas de evaluación local disponibles (contraseña `EscallDemo2026!`):
     - **Administrador:** `admin@demo.test` (Fernando Quiñones)
     - **Supervisor:** `supervisor@demo.test` (Andrea Mendoza)
     - **Analista:** `analista@demo.test` (Jorge Salazar)
     - **Asesor:** `asesor@demo.test` (Carlos Ramírez)
3. En entorno local, puede alternar entre los cuatro perfiles desde el menú de usuario en el encabezado (**Cambiar perfil**).

## 2. Búsqueda y Ficha del cliente
- Utilice el **Buscador global** (`Ctrl + K`) o el módulo **Clientes**.
- Un DNI exacto (ej. `90000001`) abre directamente la ficha del cliente; una búsqueda por nombre o apellido con múltiples resultados muestra la tabla seleccionable.
- Use los botones de copia rápida para DNI, códigos de operación y teléfonos.

## 3. Operaciones, Alertas y Notificaciones
- **Centro de control:** Consulta de conexión CRM, última sincronización, próxima ejecución, historial y reintento manual.
- **Gestiones / Promesas de pago / Pagos:** Tablas operativas con fechas `DD/MM/YYYY`, montos `S/` (`es-PE`), filtros, detalle modal y emisión de constancia interna PDF en Pagos.
- **Alertas:** Filtro por prioridad/estado, revisión, salto al módulo afectado y reconocimiento sincronizado.
- **Notificaciones:** Campana en el encabezado y módulo Notificaciones con activación explícita de Web Notifications API. La comprobación manual de notificaciones se encuentra en **Preferencias** e **Integraciones API**.

## 4. Carga de datos, Reportes y Gestión Documental
- **Carga de datos:** Descarga de plantilla CSV, carga drag & drop de `.csv` o `.xlsx`, validación estructural, vista previa y registro en **Historial de importaciones**.
- **Reportes:** 8 tipos de reportes con vista previa sincronizada, exportación **CSV** y descarga **PDF**.
- **Plantillas documentales:** Gestión de plantillas `.docx`, variables dinámicas copiables, control de versiones, generación y vista previa local de Word/PDF, e **Historial documental**.

## 5. Accesibilidad
- Desde el menú de perfil o el pie de página abra **Accesibilidad y voz** para ajustar tamaño de texto (100%–200%), activar **Alto contraste**, reducir animaciones o utilizar la lectura en voz alta (**Web Speech API**).
