# 01 — Descripción General del Sistema ESCALL Control

## 1. Propósito del sistema
**ESCALL Control** es una plataforma web empresarial diseñada para centralizar, supervisar y analizar las operaciones de cobranza de **ESCALL Perú**. Su objetivo es complementar las operaciones del CRM existente —sin pretender reemplazarlo totalmente— brindando una capa moderna de consulta unificada, control operativo, trazabilidad documental, alertas tempranas y accesibilidad inclusiva bajo estándares de Interacción Hombre-Máquina (IHM).

## 2. Alcance funcional del prototipo final
El prototipo integral implementado en React + TypeScript + Vite 6.4.6 cubre el ciclo completo de interacción académica:
- **Autenticación demostrativa y 4 perfiles diferenciados:** Administrador, Supervisor, Analista y Asesor (con matriz centralizada de permisos visuales y restricción de cartera para el perfil Asesor).
- **Supervisión operativa:** Dashboard principal con modo demostrativo explícito, Centro de control de sincronizaciones CRM y Rendimiento de asesores.
- **Operación diaria de cobranza:** Consulta de gestiones (solo lectura CRM), Ficha 360° del cliente (datos personales, operaciones, teléfonos, gestiones, promesas, pagos y documentos), seguimiento de Promesas de pago, consulta de Pagos con generación de constancia interna PDF y Centro de alertas operativas.
- **Notificaciones y comunicación:** Panel integrado en la campana del header y Centro de notificaciones con integración real a **Web Notifications API**.
- **Datos y reportes:** Carga real de archivos CSV/XLSX sintéticos con validación estructural, Historial de importaciones con descarga de observaciones y módulo de Reportes corporativos exportables a CSV y PDF local.
- **Gestión documental:** Administrador de plantillas Word (`.docx`) con inspección de variables dinámicas, control de versiones, motor local demostrativo (`JSZip` + `jsPDF`), adaptador preparado para **PHPWord + iLovePDF API** e Historial documental.
- **Administración e integraciones:** Administración de usuarios con auditoría básica, Parámetros del sistema en 7 pestañas y panel de **Integraciones API** con estados reales verificados.
- **Accesibilidad IHM:** Zoom tipográfico hasta 200%, alto contraste WCAG AA, reducción de animaciones, navegación por teclado y lectura asistida mediante **Web Speech API**.

## 3. Identidad visual corporativa
El sistema conserva estrictamente la identidad de **ESCALL Perú** (`public/escall-logo-original.png`), paleta corporativa (`#0035C8`, `#0022AC`, `#0048E5`, `#F5F7FB`, `#E3EEFF`, `#7C5CFF`, `#4FD1C5`), superficies limpias con glassmorphism ligero, tipografía legible y coherencia entre los 18 módulos implementados.
