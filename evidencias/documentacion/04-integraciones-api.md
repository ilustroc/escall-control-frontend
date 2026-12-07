# 04 — Integraciones API y Arquitectura Documental

## 1. Inventario de APIs y estado real verificado
| Integración | Tipo | Estado en Prototipo | Observaciones técnicas |
| :--- | :--- | :--- | :--- |
| **ESCALL REST API** | Backend interno Laravel | Modo demostración | Controlado por `VITE_APP_DATA_MODE=demo`. |
| **Alerts API** | Capa REST interna | Modo demostración | Contratos `GET /api/alerts`, `GET /api/alerts/{id}`, `POST /api/alerts/{id}/ack`, `GET /api/alerts/summary`. |
| **Web Notifications API** | Nativa del navegador | Disponible / Operativa | Solicita permiso solo al hacer clic (`Notification.requestPermission()`). No usa Web Push en segundo plano. |
| **iLovePDF API** | Externa (vía Backend) | Pendiente de configuración | Adaptador preparado en `documentService.ts`. Sin claves en React. Respaldo local con `jsPDF`. |
| **Web Speech API** | Nativa del navegador | Disponible | `window.speechSynthesis` con voz en español bajo demanda. |
| **Clipboard API** | Nativa del navegador | Operativa | Copiado de DNI, operación, teléfonos y variables `${...}`. |
| **Brevo API** | Externa (Email) | Pendiente de configuración | Planificada para envío de constancias y reportes desde Laravel. |

## 2. Flujo de Alertas y Notificaciones

```mermaid
flowchart LR
    EV["Evento Operativo (Promesa vencida / Sync fallido / Importación)"] --> AA["Alerts API (GET/POST /api/alerts)"]
    AA --> UI["Centro de Alertas (/alertas)"]
    AA --> BELL["Campana Header + Centro Notificaciones"]
    BELL --> WNA{"Permiso Web Notifications API"}
    WNA -- "Concedido" --> NAT["Notificación nativa del navegador"]
    WNA -- "Rechazado / Pendiente" --> INT["Solo historial interno (siempre operativo)"]
    UI --> ACK["Usuario reconoce alerta (POST /ack)"]
    ACK --> SYNC["Actualiza estado en Alertas y marca leída la notificación"]
```

## 3. Flujo de Procesamiento de Plantillas Word y Conversión con iLovePDF

```mermaid
sequenceDiagram
    participant Admin as Administrador
    participant UI as Plantillas Documentales (React)
    participant Local as Motor Local (JSZip + jsPDF)
    participant API as Laravel + PHPWord (Futuro)
    participant PDF as iLovePDF API (Externo)

    Admin->>UI: Carga archivo .docx
    UI->>Local: Inspecciona word/document.xml y detecta ${variables}
    Admin->>UI: Selecciona cliente ficticio y genera documento
    alt Entorno Demo Local (Actual)
        UI->>Local: Reemplaza variables en DOCX y genera PDF real con jsPDF
        Local-->>UI: Vista previa PDF + Descarga .docx / .pdf + Registro en Historial
    else Entorno Producción (Futuro)
        UI->>API: POST /api/documents/generate
        API->>API: PHPWord reemplaza variables en .docx
        API->>PDF: Envía .docx con credenciales privadas del servidor
        PDF-->>API: Devuelve PDF convertido
        API-->>UI: URL de descarga segura + Historial documental
    end
```
