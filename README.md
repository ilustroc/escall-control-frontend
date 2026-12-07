# ESCALL Control — Frontend

Plataforma web empresarial de **ESCALL Perú** diseñada para centralizar, supervisar y analizar las operaciones de cobranza, complementando las operaciones del CRM existente con consulta 360° de clientes, seguimiento de gestiones, promesas de pago, pagos, alertas, notificaciones, importaciones, reportes, gestión documental y accesibilidad inclusiva (IHM).

---

## Capturas representativas

| Acceso corporativo | Dashboard | Centro de control |
| :---: | :---: | :---: |
| ![Login](evidencias/capturas/01-login.png) | ![Dashboard](evidencias/capturas/02-dashboard.png) | ![Centro de control](evidencias/capturas/03-centro-control.png) |

| Ficha del cliente | Plantillas documentales | Integraciones API |
| :---: | :---: | :---: |
| ![Ficha cliente](evidencias/capturas/07-ficha-cliente.png) | ![Plantillas](evidencias/capturas/20-plantillas-documentales.png) | ![Integraciones](evidencias/capturas/26-integraciones-api.png) |

*(Las 30 capturas completas se encuentran en `evidencias/capturas/`.)*

---

## Tecnologías utilizadas

- **React 19.1.1** + **TypeScript 5.8.3**
- **Vite 6.4.6**
- **CSS Design Tokens** (paleta corporativa ESCALL Perú `#0035C8` / `#0022AC`, glassmorphism ligero, alto contraste WCAG AA y diseño responsive)
- **jsPDF** (generación local de PDF en navegador)
- **JSZip** (lectura/generación de plantillas Word `.docx` y parseo real de hojas `.xlsx`)
- **Web APIs nativas:** Web Notifications API, Web Speech API y Clipboard API

---

## Arquitectura del frontend

```text
src/
├── components/      # Iconografía, logotipo, gráficos reutilizables y panel de accesibilidad
├── context/         # DemoStoreContext (estado coherente compartido entre módulos)
├── features/        # Módulos funcionales independientes (auth, dashboard, control-center,
│                    # advisors, clients, interactions, promises, payments, alerts,
│                    # notifications, imports, reports, documents, integrations, administration)
├── layouts/         # AppLayout, Sidebar contraíble, Header, GlobalSearch, campana y perfil
├── mocks/           # Datos sintéticos centralizados (100% ficticios)
├── router/          # Enrutamiento SPA con protección estructural por rol
├── services/        # Capa REST desacoplada (apiConfig, alerts, documents, notifications, integrations)
├── styles/          # Tokens, layout, clientes, módulos, responsive y accesibilidad
├── types/           # Tipos de dominio y matriz centralizada de permisos por rol
└── utils/           # Motores locales (documentEngine, fileParsers, formatters)
```

---

## Módulos implementados

- **Autenticación:** Login Glassmorphism con logotipo original de ESCALL Perú (`public/escall-logo-original.png`).
- **General:** Dashboard operativo con filtros y gráficos, Centro de control de sincronizaciones y Rendimiento de asesores.
- **Operaciones:** Gestiones (consulta solo lectura CRM), Clientes — Ficha 360° (7 pestañas + copiado rápido), Promesas de pago, Pagos (con emisión de constancia interna PDF), Alertas y Notificaciones.
- **Datos y Reportes:** Carga de datos (validación real de CSV/XLSX), Historial de importaciones y Reportes corporativos (8 tipos exportables a CSV y PDF).
- **Administración:** Usuarios (gestión y auditoría básica), Parámetros del sistema (7 pestañas), Plantillas documentales Word (`.docx` con variables dinámicas y versiones), Historial documental e Integraciones API.

---

## Instalación y ejecución local

### Requisitos
- Node.js 18+ y NPM.

### Pasos
```bash
npm install
npm run dev
```

Si el puerto `5173` está ocupado, puede iniciar en otro puerto:
```bash
npx vite --host 127.0.0.1 --port 5174 --strictPort
```

### Compilación y auditoría
```bash
npm run build
npm audit
```

---

## Cuentas ficticias de acceso local y perfiles

> **Importante:** Estas cuentas son exclusivamente para evaluación local en modo `VITE_APP_DATA_MODE=demo`. La autorización real de producción debe validarse en el backend Laravel.

Contraseña local común: `EscallDemo2026!`

| Perfil | Usuario | Correo local | Alcance |
| :--- | :--- | :--- | :--- |
| **Administrador** | Fernando Quiñones | `admin@demo.test` | Acceso general, usuarios, parámetros, plantillas e integraciones API. |
| **Supervisor** | Andrea Mendoza | `supervisor@demo.test` | Monitoreo operativo, rendimiento, clientes, alertas y reportes. |
| **Analista** | Jorge Salazar | `analista@demo.test` | Indicadores, carga de datos, historial de importaciones y reportes. |
| **Asesor** | Carlos Ramírez | `asesor@demo.test` | Solo clientes asignados a su cartera, gestiones, promesas y pagos permitidos. |

---

## Estado real de integraciones y APIs

### Integraciones funcionales en esta versión
- **Web Notifications API:** Solicitud explícita de permiso (`Notification.requestPermission()`) y avisos nativos del navegador con respaldo en historial interno.
- **Web Speech API:** Lectura asistida en voz alta en español bajo demanda (`speechSynthesis`).
- **Clipboard API:** Copiado rápido de DNI, códigos de operación, teléfonos y variables `${...}`.
- **Generación local de Word y PDF:** Lectura/reemplazo de `.docx` con `JSZip` y emisión de `.pdf` descargable con `jsPDF`.
- **Servicio local de alertas:** Adaptador centralizado que reproduce el contrato REST propuesto (`/api/alerts/*`).

### Integraciones pendientes de configuración productiva
- **Backend Laravel y base de datos MySQL:** Contratos REST preparados mediante `VITE_APP_DATA_MODE=api` y `VITE_API_BASE_URL` (sin fallback silencioso a datos locales).
- **Sincronización CRM productiva:** Procesos de fondo pendientes de enlace con el servidor CRM.
- **PHPWord + iLovePDF API:** Conversión Office a PDF desde servidor Laravel (las claves privadas nunca se exponen en React ni en variables `VITE_*`).
- **Brevo API:** Envío de correo transaccional corporativo pendiente de dominio y credenciales en backend.

---

## Accesibilidad (IHM / WCAG 2.1 AA)

- Escalado tipográfico persistente al **100%, 125%, 150% y 200%**.
- Modo de **alto contraste** y **reducción de animaciones**.
- Navegación por teclado, foco visible, semántica ARIA y textos alternativos para gráficos.
- Síntesis de voz (**Web Speech API**) como complemento a lectores de pantalla dedicados (NVDA/JAWS).

---

## Resultados de validación y evidencias

- **Compilación (`npm run build`):** `tsc --noEmit && vite build` — **0 errores**.
- **Auditoría (`npm audit`):** **0 vulnerabilidades**.
- **Errores de consola en recorrido E2E:** **0 errores**.
- **Evidencias incluidas:**
  - `evidencias/capturas/`: 30 capturas reales actualizadas.
  - `evidencias/documentacion/`: 10 documentos académicos y técnicos.
  - `evidencias/diagramas/`: Diagramas Mermaid consolidados.
  - `evidencias/pruebas/`: Registro de validación técnica.
