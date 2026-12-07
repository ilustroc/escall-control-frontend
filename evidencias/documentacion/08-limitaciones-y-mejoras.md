# 08 — Limitaciones del Prototipo y Mejoras Futuras (Paso a Producción)

## 1. Diferencias explícitas entre el prototipo y la implementación productiva
| Aspecto | Prototipo Académico Actual | Implementación Productiva Futura |
| :--- | :--- | :--- |
| **Autenticación y roles** | Cuentas demostrativas locales y visibilidad estructural en React. | Laravel Sanctum / JWT con Policies y validación obligatoria en backend. |
| **Persistencia de datos** | `DemoStoreContext` + `localStorage` con registros 100% sintéticos. | Base de datos relacional **MySQL** con auditoría y respaldos. |
| **Sincronización CRM** | Procesos simulados en Centro de control. | Colas Laravel (`Horizon` / `Queue`) conectadas a la BD/API del CRM. |
| **Fórmulas KPI y umbrales** | Cifras ilustrativas explícitas y parámetros marcados como "Pendiente de definición". | Reglas de negocio aprobadas por gerencia de ESCALL Perú. |
| **Generación documental** | Motor local demostrativo (`JSZip` para `.docx` y `jsPDF` para `.pdf`). | **PHPWord** en Laravel + **iLovePDF API** (credenciales privadas en servidor). |
| **Notificaciones** | Historial interno + Web Notifications API (pestaña abierta). | WebSockets (Pusher/Reverb) + Service Workers para Web Push en segundo plano. |
| **Correo transaccional** | Tarjeta **Brevo API** en estado "Pendiente de configuración". | Envío real vía Brevo API con plantillas verificadas de dominio corporativo. |

## 2. Limitaciones técnicas identificadas durante las pruebas
1. **Repositorios de referencia privados:** `ilustroc/escall-control-frontend` y `ilustroc/escall-control-backend` no estaban públicos al momento de la validación; los contratos REST documentados deberán contrastarse con los controladores reales de Laravel al integrarse.
2. **Previsualización PDF en navegadores headless:** El `<iframe>` con `blob:` PDF funciona correctamente en navegadores de escritorio con visor nativo, aunque en entornos headless sin plugin PDF se visualiza como marco oscuro (la descarga del archivo `.pdf` real funciona siempre).
3. **Exportación Excel (`.xlsx`):** La exportación de reportes genera archivos `.csv` y `.pdf` reales; la generación nativa de libros `.xlsx` formateados se reserva para el backend Laravel (`Laravel Excel / PhpSpreadsheet`).
4. **Ruta de proyecto local:** El entorno activo se encontró en `c:\GitHub\maquina-hombre` (la ruta `C:\proyecto de ihm` no existía en disco); todas las evidencias se generaron dentro de `c:\GitHub\maquina-hombre\evidencias`.
