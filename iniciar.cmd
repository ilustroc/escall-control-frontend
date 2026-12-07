@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instala Node.js 22 LTS antes de continuar. & pause & exit /b 1)
where npm >nul 2>&1 || (echo npm no esta disponible. & pause & exit /b 1)
if not exist node_modules\vite\bin\vite.js (
  call npm install
  if errorlevel 1 (echo Error instalando dependencias. & pause & exit /b 1)
)
echo Abre http://localhost:5173 cuando Vite este listo.
call npm run dev
pause
