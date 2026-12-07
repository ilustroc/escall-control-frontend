@echo off
set "PHP_BIN=php"
if exist "C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe" (
  set "PHP_BIN=C:\laragon\bin\php\php-8.3.30-Win32-vs16-x64\php.exe"
)
echo Iniciando ESCALL Control Full Stack (Laravel + React)...
start "ESCALL Backend (Laravel 8000)" cmd /k "cd /d C:\GitHub\escall-control-backend && "%PHP_BIN%" artisan serve --host=127.0.0.1 --port=8000"
timeout /t 2 /nobreak >nul
start "ESCALL Frontend (Vite 5174)" cmd /k "cd /d C:\GitHub\maquina-hombre && npx vite --host 127.0.0.1 --port 5174 --strictPort"
echo Backend:  http://127.0.0.1:8000/api/health
echo Frontend: http://127.0.0.1:5174/
