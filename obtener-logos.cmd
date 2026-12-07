@echo off
cd /d "%~dp0"
if not exist public mkdir public
if not exist public\escall-logo.png curl.exe --fail --location --silent --show-error "https://raw.githubusercontent.com/ilustroc/escall-control-frontend/main/public/escall-logo.png" -o public\escall-logo.png
if errorlevel 1 exit /b 1
if not exist public\escall-logo-white.png curl.exe --fail --location --silent --show-error "https://raw.githubusercontent.com/ilustroc/escall-control-frontend/main/public/escall-logo-white.png" -o public\escall-logo-white.png
if errorlevel 1 exit /b 1
echo Logotipos disponibles en public.
