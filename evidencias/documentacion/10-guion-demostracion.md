# 10 — Guion de Demostración Académica (8 a 10 minutos)

## Minuto 0:00 – 1:30 | Presentación e Inicio de Sesión
- Mostrar la pantalla de **Login** (`01-login.png`) resaltando el logotipo original de **ESCALL Perú**, el estilo glassmorphism ligero y los 4 perfiles demostrativos.
- Ingresar como **Administrador** con un clic y mostrar el **Dashboard** (`02-dashboard.png`), explicando el **Modo Demostración explícito** y por qué no se inventan fórmulas oficiales no confirmadas.

## Minuto 1:30 – 3:30 | Operaciones y Ficha 360° del Cliente
- Usar el **Buscador global** o el módulo **Clientes** con `"VALVERDE"` (tabla múltiple) y luego abrir la **Ficha 360°** (`VALVERDE TORRES CARLOS ALBERTO`, DNI `90000001`).
- Recorrer **Operaciones**, **Teléfonos** (probar botón de copia rápida con Clipboard API), **Gestiones**, **Promesas** y **Pagos**.
- Mostrar cómo los mismos registros aparecen de forma 100% coherente en **Gestiones** (solo lectura CRM), **Promesas de pago** y **Pagos** (generar una **Constancia PDF** en vivo).

## Minuto 3:30 – 5:00 | Alertas, Web Notifications API y Centro de Control
- Entrar a **Centro de control** y ejecutar **Reintentar sincronización (Demo)**.
- Entrar a **Alertas**, mostrar el contrato REST **Alerts API** y pulsar **Reconocer** en una alerta activa (mostrar actualización inmediata del contador).
- Abrir la campana del header → **Centro de notificaciones** → pulsar **Activar notificaciones del navegador** y **Enviar notificación de prueba**.

## Minuto 5:00 – 7:00 | Gestión Documental (Word + PDF) e Integraciones API
- Abrir **Plantillas documentales**, mostrar el catálogo de **Variables dinámicas** (copiar `${cliente_nombre}` con 1 clic) y el modal de carga `.docx`.
- Pulsar **Generar** en *Constancia Interna de Pago*, ejecutar el **Motor Local (DOCX + PDF)**, mostrar la barra de progreso, la vista previa PDF real y la descarga.
- Probar **iLovePDF API** para demostrar la transparencia del estado *"Pendiente de configuración"* sin simular respuestas falsas.
- Mostrar **Historial documental** y el panel **Integraciones API** (7 tarjetas).

## Minuto 7:00 – 8:30 | Roles, Usuarios y Accesibilidad IHM
- Cambiar en el header del perfil **Administrador** a **Asesor** para demostrar el filtrado del sidebar y el bloqueo del cliente `90000005` (de otro asesor).
- Volver a **Administrador**, abrir **Accesibilidad y voz**, activar **Alto contraste**, ampliar texto al **200%** y demostrar **Leer pantalla actual** (Web Speech API).
- Cerrar sesión mostrando el retorno limpio al Login.
