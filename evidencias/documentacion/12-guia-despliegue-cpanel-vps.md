# 12 — Guía de Despliegue (cPanel / VPS) y Activación de iLovePDF

> **Importante:** No ejecutar despliegues sobre el entorno productivo de ESCALL Perú. Utilizar siempre una base de datos independiente y datos sintéticos para evaluación académica.

---

## 1. Requisitos del servidor (cPanel o VPS Linux)
- **PHP:** 8.3 o superior (recomendado PHP 8.3 / 8.4 / 8.5) con extensiones:
  `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`, `fileinfo`, `zip` y **`gd`** *(habilitar `ext-gd` permite actualizar `phpoffice/phpword` a `^1.4` y `phpoffice/math` a `^0.3`, resolviendo el último aviso de `composer audit`)*.
- **Base de datos:** MySQL 8.0+ o MariaDB 10.6+ con `utf8mb4` / `utf8mb4_unicode_ci` y zona horaria `America/Lima` (`-05:00`).
- **Node.js (solo para compilar frontend en CI o local):** Node.js 18+ / 20+.
- **HTTPS obligatorio:** Certificado SSL/TLS activo (Let's Encrypt / AutoSSL) tanto en el dominio del frontend como en la API.

---

## 2. Despliegue del Backend Laravel (`escall-control-backend`)

1. **Subir código fuente** fuera de `public_html` (ejemplo: `/home/<usuario>/escall-control-backend`).
2. **Instalar dependencias de producción:**
   ```bash
   composer install --no-dev --optimize-autoloader --no-interaction
   ```
3. **Crear base de datos independiente** (nunca apuntar a `escarperu_production` ni `escarperu_software`):
   ```sql
   CREATE DATABASE escall_control_ihm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
4. **Configurar `.env` del servidor** (permisos `600`, nunca en Git):
   ```env
   APP_NAME="ESCALL Control"
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://api-ihm.tudominio.com
   FRONTEND_URL=https://ihm.tudominio.com

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=escall_control_ihm
   DB_USERNAME=usuario_bd_dedicado
   DB_PASSWORD=contrasena_segura

   ESCALL_ALLOWED_DATABASES=escall_control_ihm
   ESCALL_BLOCKED_DATABASES=escarperu_production,escarperu_software,ESCALL

   ILOVEPDF_PUBLIC_KEY=
   ILOVEPDF_SECRET_KEY=
   ```
5. **Generar clave, cachear configuración y ejecutar migraciones + seeders sintéticos:**
   ```bash
   php artisan key:generate --force
   php artisan migrate --force
   php artisan db:seed --force
   php artisan db:seed --class=IhmUniversitySeeder --force
   php artisan config:cache
   php artisan route:cache
   ```
6. **Permisos y almacenamiento privado:**
   - `chmod -R 775 storage bootstrap/cache`
   - Asegurar que `storage/app/private/documents/` NO sea accesible públicamente desde HTTP (las descargas solo ocurren mediante `GET /api/documents/{id}/download` con token Sanctum).
   - Apuntar el DocumentRoot del subdominio API exclusivamente a `/home/<usuario>/escall-control-backend/public`.
7. **CORS (`config/cors.php`):**
   - Confirmar que `FRONTEND_URL` coincide exactamente con el origen HTTPS del frontend (sin barra final).
8. **Scheduler (Cron de cPanel / systemd en VPS):**
   ```cron
   * * * * * cd /home/<usuario>/escall-control-backend && php artisan schedule:run >> /dev/null 2>&1
   ```

---

## 3. Despliegue del Frontend React (`escall-control-frontend`)

1. Crear `.env.production.local` (no subir a Git):
   ```env
   VITE_APP_DATA_MODE=api
   VITE_API_BASE_URL=https://api-ihm.tudominio.com/api
   ```
2. Compilar artefactos estáticos:
   ```bash
   npm ci
   npm run build
   ```
3. Subir el contenido de `dist/` al DocumentRoot del frontend (ej. `public_html/`).
4. **Regla SPA (`.htaccess` en Apache/cPanel o `try_files` en Nginx):**
   ```apache
   RewriteEngine On
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule ^ index.html [L]
   ```

---

## 4. Gestión híbrida de integraciones (`iLovePDF API` y `Brevo API`) y respaldo de `APP_KEY`

ESCALL Control soporta dos modos para configurar integraciones externas:

1. **Administrada desde el sistema (recomendado para administración operativa):**
   - El administrador activo configura las claves desde **Administración → Integraciones API** con confirmación de contraseña.
   - Las credenciales se cifran en MySQL (`integration_credentials`) utilizando `APP_KEY` de Laravel.
   - Puede probar autenticación (`POST /v1/auth` en iLovePDF o `GET /v3/account` en Brevo), ejecutar una conversión de documento sintético o enviar un correo de comprobación, y consultar el historial de auditoría.
2. **Administrada y bloqueada desde el servidor (`.env`):**
   - Defina `ILOVEPDF_LOCKED_BY_SERVER=true` o `BREVO_LOCKED_BY_SERVER=true` junto con las claves en `.env` y ejecute `php artisan config:cache`. El panel pasará a modo solo lectura (`HTTP 403` ante intentos de cambio).

### Respaldo y rotación de `APP_KEY`
- **Crítico:** Las credenciales guardadas en `integration_credentials` dependen de `APP_KEY`. Conserve un respaldo cifrado de `APP_KEY` fuera del repositorio Git.
- Si rota `APP_KEY` en producción, elimine o vuelva a registrar las credenciales cifradas desde el panel administrativo inmediatamente después de la rotación.

### Requisitos PHP verificados
- Utilizar **PHP 8.3+** con `ext-gd` habilitado (`phpoffice/phpword ^1.4` y `phpoffice/math ^0.3`, con `0` vulnerabilidades en `composer audit`).
