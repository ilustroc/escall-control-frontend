# Registro de Validación Técnica Final — ESCALL Control

- **Fecha de validación final:** 2026-12-07
- **Directorio del proyecto:** `c:\GitHub\maquina-hombre`
- **URL local verificada:** `http://127.0.0.1:5174/`

## 1. Compilación (`npm.cmd run build`)
- Comando: `tsc --noEmit && vite build`
- Resultado: **EXIT CODE 0** (0 errores TypeScript, 347 módulos transformados, construido en `4.81 s`).

## 2. Auditoría de Seguridad (`npm.cmd audit`)
- Resultado: **`found 0 vulnerabilities`** (106 paquetes auditados, sin `npm audit fix --force`).

## 3. Refinamiento UI/UX Empresarial Verificado
- Eliminada terminología académica/demo redundante de las pantallas operativas.
- Nombres de usuarios actualizados a perfiles profesionales: **Fernando Quiñones** (Administrador), **Andrea Mendoza** (Supervisor), **Jorge Salazar** (Analista), **Carlos Ramírez** (Asesor).
- Fechas normalizadas a formato `DD/MM/YYYY` y montos en `S/` (`es-PE`).
- Estados técnicos y limitaciones centralizados en **Administración → Integraciones API** (`Conectado`, `Disponible`, `Sin conexión`, `Sin configurar`, `No compatible`, `Error`).
- Regeneradas las **30 capturas reales** en `evidencias/capturas/` (1366×768 y vista móvil 390×844) con **0 errores en consola**.


## 4. Cierre de Seguridad y Administración de Integraciones API (Full Stack)
- **Backend PHP 8.3.30 (`ext-gd` activo):** `phpoffice/phpword 1.4.0` + `phpoffice/math 0.3.0` + Laravel `13.45.0`.
- **`composer validate`:** válido; **`composer audit`:** `No security vulnerability advisories found.` (**0 vulnerabilidades**).
- **`composer check-platform-reqs`:** 100% satisfecho.
- **Suite PHPUnit backend (`php artisan test`):** **82/82 pruebas aprobadas** (981 aserciones, 0 fallos), incluyendo `AdminIntegrationsTest` (cifrado en BD, confirmación de contraseña, bloqueo por servidor, orden híbrido, auditoría sanitizada, rate limiting, `Http::fake()` de iLovePDF y Brevo, validación anti-SSRF y `%PDF-`).
- **Frontend (`npm.cmd run build` + `npm.cmd audit`):** compilación limpia (`0` errores TypeScript) y **`found 0 vulnerabilities`**.
- **Nuevas capturas E2E:** `26-integraciones-api.png`, `32-config-ilovepdf.png`, `33-config-brevo.png`, `34-auditoria-integraciones.png` (sin claves reales expuestas).
