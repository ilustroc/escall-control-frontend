# ESCALL CONTROL — DOCUMENTO DE DISEÑO UX/UI & IDENTIDAD CORPORATIVA
**Sistema:** ESCALL Control · Sistema Interno de Cobranzas ESCALL Perú  
**Versión:** 1.2  
**Fecha:** Noviembre de 2026  

---

## 1. Fundamentos de Diseño Centrado en el Usuario (DCU)

ESCALL Control ha sido diseñado bajo principios de usabilidad profesional y las **10 Heurísticas de Usabilidad de Jakob Nielsen**, priorizando una experiencia clara, predecible y eficiente para los usuarios operativos y de gestión de cobranza:

1. **Visibilidad del estado del sistema:**
   - La cabecera global siempre exhibe la procedencia y corte del dato: *"Corte operativo validado al 02/11/2026 01:00 (Staging ESCALL)"*.
   - El asistente de importación (Wizard) cuenta con un indicador de 6 pasos claros que informa en qué etapa se encuentra el proceso.
   - Las cargas, reprocesamientos y formularios cuentan con indicadores visuales de procesamiento (spinners, mensajes de progreso y confirmaciones).

2. **Correspondencia entre el sistema y el mundo real:**
   - Terminología bancaria peruana familiar para el analista: tramo de mora (días de atraso), DNI de 8 dígitos, moneda Soles (PEN `S/`), canales bancarios oficiales (BCP, BBVA, Interbank, Banco de la Nación), tipificaciones CD (Contacto Directo), CI (Contacto Indirecto) y NC (No Contacto).

3. **Control y libertad del usuario:**
   - En la navegación profunda (ej. Ficha 360° del Cliente), existe un botón persistente de retorno (*«Volver»*) que preserva los filtros aplicados en el origen.
   - En el Asistente de Carga, el usuario puede retroceder de paso en cualquier momento antes de confirmar la persistencia definitiva.

4. **Consistencia y estándares:**
   - Estilo corporativo B2B con navegación lateral agrupada, tablas ordenables con paginación uniforme y tarjetas KPI con tooltips explicativos de fórmulas.
   - Botón transversal de *«Limpiar Filtros»* sincronizado en tiempo real en todos los módulos.

5. **Prevención de errores y recuperación:**
   - Modal de confirmación con detalle explícito para acciones destructivas (como el restablecimiento de datos).
   - Zona de cuarentena / staging en la importación de archivos: un archivo con errores **nunca** contamina la base de datos de cobranzas. Las filas erróneas se aíslan y se ofrece su descarga en un CSV de incidencias con indicación de fila, columna y causa.

6. **Reconocimiento antes que memorización:**
   - Los KPIs prioritarios muestran sus fórmulas y denominadores al posar el cursor sobre el ícono de ayuda.
   - Los selectores de roles y filtros activos se muestran en badges visibles en todo momento.

---

## 2. Sistema de Diseño (Design System)

### 2.1 Paleta Cromática Institucional (ESCALL Perú)
Diseñada en base a la identidad corporativa oficial de **ESCALL Perú** y cumpliendo con el estándar **WCAG 2.2 Nivel AA** de contraste:
- **Azul Principal (`#0035C8`):** Color primordial de la marca para botones principales, estados activos, enlaces y gráficos prioritarios.
- **Azul Oscuro (`#0022AC`):** Barra lateral (Sidebar), cabeceras y elementos estructurales. Transmite solidez institucional.
- **Azul de Apoyo (`#0048E5`):** Estados de interacción, iluminación y acentos visuales secundarios.
- **Gris Corporativo (`#BCBCBC`):** Bordes secundarios, divisores, marcas y scrollbars.
- **Blanco (`#FFFFFF`):** Contenedores de tarjetas y fondos limpios de lectura.
- **Negro / Texto Oscuro (`#111111`):** Tipografía de títulos y datos de máximo contraste.
- **Verde Éxito (`#10A66A`):** Registros válidos, promesas cumplidas, estado activo de usuarios y metas alcanzadas.
- **Ámbar Advertencia (`#F59E0B`):** Contactos indirectos (CI), promesas por vencer, archivos con observaciones y estados en proceso.
- **Rojo Severidad / Error (`#DC4040`):** Clientes sin gestión, promesas de pago vencidas e incidencias críticas.

### 2.2 Tipografía y Espaciado
- **Familia tipográfica:** *Inter* (Google Fonts), optimizada para pantallas con alta densidad de datos.
- **Escala modular:** Basada en múltiplos de 4 y 8 píxeles:
  - Títulos principales: `20px` a `24px`, font-weight 700.
  - Subtítulos y tarjetas: `14px` a `16px`, font-weight 600.
  - Texto de cuerpo: `12px` a `14px`, line-height `1.5`.
  - Etiquetas y metadatos: `10px` a `11px`, font-weight 600, uppercase en tablas.

### 2.3 Componentes Reutilizables
- `EscallLogo`: Logotipo institucional con variantes color y blanco para fondos oscuros.
- `Badge`: Variantes semánticas con bordes y tipografía legible.
- `Button`: Variantes primaria, secundaria, outline, peligro, éxito y ghost, con soporte nativo de icono, teclado y estado de carga (`isLoading`).
- `Card`: Estructura unificada (CardHeader, CardTitle, CardDescription, CardContent, CardFooter).
- `Modal`: Ventana accesible con trampa de foco, cierre con tecla `Escape` y backdrop con desenfoque suave.
- `KpiCard`: Tarjeta interactiva con soporte de enlace directo (drill-down), badge de estado y tooltip de fórmula.
- `FilterBar`: Barra persistente de filtrado por periodo, cartera y asesor con retroalimentación de filtros activos.
- `EmptyState`: Ilustración y mensaje de recuperación para estados sin resultados.

---

## 3. Matriz de Roles y Perfiles Operativos

| Perfil | Objetivo Principal | Tareas Clave | Acceso a Módulos |
| :--- | :--- | :--- | :--- |
| **Administrador** | Gobernanza del sistema, control de accesos e indicadores ejecutivos. | Crear/editar usuarios, activar/desactivar cuentas, configurar umbrales y consultar resúmenes ejecutivos e informes agregados (funciones unificadas con la antigua Gerencia). | Acceso completo: Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Cargas, Historial, Alertas, Reportes y `/administracion/*`. |
| **Supervisor** | Control intradiario y cumplimiento de metas operativas. | Monitorear asesores, detectar clientes sin gestión, auditar promesas vencidas, gestionar alertas del equipo. | Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Historial, Alertas y Reportes. |
| **Analista** | Ingesta, validación y consolidación de datos. | Cargar archivos CSV vía Wizard en 6 pasos, revisar observaciones fila/columna, descargar bitácoras de error y reprocesar staging. | Dashboard, Monitor, Centro de Control, Asesores, Gestiones, Clientes, PDP, Pagos, Cargas masivas, Historial, Alertas y Reportes. |
| **Asesor** | Gestión directa y personalizada de su cartera asignada. | Gestionar deudores asignados, auditar llamadas propias, controlar promesas pactadas, revisar pagos de cartera y atender alertas individuales. | Experiencia personalizada y aislada: Dashboard Personal, Mis Clientes (con Ficha 360° restringida a sus clientes), Mis Gestiones, Mis Promesas de Pago y Mis Alertas. *(Sin acceso a administración, cargas, configuración ni datos de otros asesores)*. |

> [!NOTE]
> **Consideración de Seguridad y Aislamiento:**  
> Las restricciones de acceso por rol implementadas en el frontend (navegación lateral dinámica, rutas protegidas `ProtectedRoute`, fijación forzada de `advisorId` en `useFilters` y validación de propiedad en `CustomerDetail`) cumplen una función de **diseño centrado en el usuario (DCU) y modelado de flujos de autorización**. Se documenta formalmente que, al sustentarse en almacenamiento local (`localStorage`), estas restricciones no constituyen seguridad de producción. En un despliegue operativo definitivo, el control de acceso debe estar respaldado por endpoints autenticados y políticas de Row-Level Security (RLS) en la base de datos.

---

## 4. Diseño Responsive Multi-Dispositivo
La interfaz ha sido validada en los 5 anchos de pantalla estándar:
- **1440 px (Escritorio grande):** Sidebar expandido persistente, cuadrícula de 4 columnas en KPIs, gráficos lado a lado.
- **1280 px (Laptop estándar):** Densidad balanceada con espaciado adaptable.
- **1024 px (Tablet horizontal):** Menús compactos y tablas con desplazamiento horizontal suave.
- **768 px (Tablet vertical):** Menú lateral colapsable (drawer flotante activado por botón hamburguesa), filtros organizados en columna.
- **390 px (Móvil moderno):** Interfaz vertical optimizada, tarjetas KPI en columna única, controles táctiles con tamaño mínimo de 44 px para accesibilidad.
