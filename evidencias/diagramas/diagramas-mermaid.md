# Diagramas Mermaid Consolidados — ESCALL Control

## 1. Arquitectura General
```mermaid
flowchart LR
    U["Usuario (Admin / Supervisor / Analista / Asesor)"] --> SPA["ESCALL Control Frontend (React + TS + Vite)"]
    SPA --> STORE["DemoStoreContext (Datos Sintéticos Coherentes)"]
    SPA --> WEBAPI["Web APIs: Notifications, Speech, Clipboard"]
    SPA --> LOCALDOC["Motor Local: JSZip (.docx/.xlsx) + jsPDF (.pdf)"]
    SPA -.-> LARAVEL["Futuro Backend Laravel REST API"]
    LARAVEL -.-> MYSQL[("MySQL")]
    LARAVEL -.-> PHPW["PHPWord"]
    PHPW -.-> ILOVE["iLovePDF API"]
    LARAVEL -.-> BREVO["Brevo API"]
```

## 2. Flujo de Autenticación
```mermaid
flowchart TD
    L["Login (/)"] --> V{"Validación credenciales"}
    V -- "Error" --> E["Mensaje accesible + foco"]
    V -- "OK" --> R["Carga sesión y permisos visuales por rol"]
    R --> D["Dashboard (/dashboard)"]
```

## 3. Búsqueda y Ficha 360° del Cliente
```mermaid
flowchart TD
    Q["Búsqueda DNI o Nombre"] --> S["Filtro alcance (Asesor: solo asignados)"]
    S --> C{"Resultados"}
    C -- "0" --> V["Estado vacío"]
    C -- "1" --> F["Ficha 360° directa (/clientes/:id)"]
    C -- "N" --> T["Tabla de coincidencias"] --> F
```

## 4. Alertas y Notificaciones
```mermaid
flowchart LR
    E["Evento Operativo"] --> A["Alerts API (/api/alerts)"]
    A --> CA["Centro de Alertas"]
    A --> CN["Campana + Centro Notificaciones"]
    CN --> W["Web Notifications API (Permiso explícito)"]
    CA --> ACK["Reconocer (POST /api/alerts/{id}/ack)"] --> SYNC["Actualiza alerta y lectura"]
```

## 5. Procesamiento de Plantillas Word e iLovePDF
```mermaid
sequenceDiagram
    participant U as Usuario
    participant FE as ESCALL Control (React)
    participant ZIP as JSZip / jsPDF (Local Demo)
    participant BE as Laravel + PHPWord (Futuro)
    participant IL as iLovePDF API (Futuro)

    U->>FE: Sube plantilla .docx y selecciona cliente
    FE->>ZIP: Detecta ${variables} en word/document.xml
    alt Modo Demo Local
        FE->>ZIP: Genera .docx y .pdf reales
        ZIP-->>U: Vista previa + Descarga + Historial documental
    else Producción
        FE->>BE: POST /api/documents/generate
        BE->>IL: Convierte DOCX -> PDF con clave privada en servidor
        IL-->>BE: PDF final
        BE-->>U: Descarga segura + Historial
    end
```
