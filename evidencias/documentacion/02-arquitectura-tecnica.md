# 02 — Arquitectura Técnica y Justificación Tecnológica

## 1. Stack tecnológico actual (Frontend Prototipo)
| Tecnología | Versión | Licencia | Justificación |
| :--- | :--- | :--- | :--- |
| React | 19.1.1 | MIT | Arquitectura basada en componentes reutilizables y estado reactivo. |
| TypeScript | 5.8.3 | Apache-2.0 | Tipado estricto de dominio (clientes, alertas, documentos, permisos) que previene errores en tiempo de compilación. |
| Vite | 6.4.6 | MIT | Empaquetado rápido con HMR instantáneo y compilación optimizada para producción. |
| CSS Design Tokens | Nativo | Estándar W3C | Control total de paleta ESCALL Perú, alto contraste WCAG AA y escalado al 200% sin dependencias pesadas. |
| jsPDF | 3.x / 4.x | MIT | Generación local real de documentos PDF demostrativos en el navegador (0 vulnerabilidades en `npm audit`). |
| JSZip | 3.10.1 | MIT / GPLv3 | Lectura real de plantillas Word (`.docx`), sustitución de variables OOXML y parseo real de hojas `.xlsx` sin librerías vulnerables. |

## 2. Estructura modular por funcionalidades (`src/`)
- `src/components/`: Componentes transversales (`Icon`, `BrandLogo`, `Charts`, `AccessibilityContext`, `AccessibilityPanel`).
- `src/context/DemoStoreContext.tsx`: Almacén centralizado persistido en `localStorage` para mantener coherencia 100% entre clientes, gestiones, promesas, pagos, alertas, notificaciones, usuarios, importaciones, plantillas y documentos generados.
- `src/services/`: Capa desacoplada preparada para REST (`apiConfig.ts`, `alertsService.ts`, `documentService.ts`, `notificationsService.ts`, `integrationsService.ts`). Controlada mediante `VITE_APP_DATA_MODE=demo|api` **sin fallback silencioso** cuando se configura en modo `api`.
- `src/features/`: Módulos independientes (`auth`, `dashboard`, `control-center`, `advisors`, `clients`, `interactions`, `promises`, `payments`, `alerts`, `notifications`, `imports`, `reports`, `documents`, `integrations`, `administration`).
- `src/utils/`: Motores locales (`documentEngine.ts` y `fileParsers.ts`).

## 3. Arquitectura General (Frontend + Futuro Backend Laravel/MySQL)

```mermaid
flowchart LR
    U["Usuario ESCALL Control"] --> FE["Frontend React + TypeScript + Vite"]
    FE -->|"Modo Demo (Actual)"| STORE["DemoStoreContext + LocalStorage"]
    FE -->|"Motores Locales"| LOCAL["JSZip DOCX/XLSX + jsPDF + Web APIs"]
    FE -.->|"Modo API REST (Futuro)"| API["Backend Laravel REST API"]
    API -.-> DB[("MySQL Cobranzas")]
    API -.-> CRM["CRM Existente"]
    API -.-> PHPW["PHPWord (.docx)"]
    PHPW -.-> ILOVE["iLovePDF API (Office -> PDF)"]
    API -.-> BREVO["Brevo API (Correo)"]
```

## 4. Comunicación entre Frontend y Backend

```mermaid
sequenceDiagram
    participant U as Usuario
    participant R as React SPA
    participant S as Services Layer
    participant L as Laravel API (Futuro)
    participant D as MySQL

    U->>R: Ejecuta acción (ej. consultar cliente o reconocer alerta)
    R->>S: Invoca servicio tipado
    alt VITE_APP_DATA_MODE = demo
        S-->>R: Responde desde DemoStoreContext (datos sintéticos)
    else VITE_APP_DATA_MODE = api
        S->>L: HTTP REST + Bearer Token
        L->>D: Consulta / Actualización autorizada por rol
        D-->>L: Resultado
        L-->>S: JSON REST
        S-->>R: Actualiza interfaz (sin fallback silencioso ante error)
    end
```

## 5. Contraste con repositorios de referencia
Los repositorios `ilustroc/escall-control-frontend` e `ilustroc/escall-control-backend` no son públicos en GitHub durante la generación de este prototipo, por lo que:
- Todos los endpoints REST propuestos (`/api/alerts/*`, `/api/admin/templates/*`, `/api/documents/*`) se documentan explícitamente como **contratos propuestos** a contrastar al enlazar el repositorio privado Laravel.
- Los permisos de los 4 roles se implementan mediante una configuración demostrativa centralizada (`src/types/roles.ts`) dejando documentado que la autorización real debe aplicarse en los middlewares y policies de Laravel.
