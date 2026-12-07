# 05 — Accesibilidad y Principios de Interacción Hombre-Máquina (IHM)

## 1. Características de accesibilidad implementadas
El prototipo fue diseñado siguiendo criterios **WCAG 2.1 nivel AA** y buenas prácticas de usabilidad:
1. **Escalado tipográfico progresivo:** 100%, 125%, 150% y 200% aplicado a la raíz (`documentElement.style.fontSize`) con persistencia en `localStorage`.
2. **Modo de Alto Contraste (`data-contrast="true"`):** Elimina transparencias de glassmorphism, refuerza bordes a `2px` en `#0F172A` y garantiza legibilidad de tarjetas, modales y etiquetas de estado.
3. **Reducción de animaciones (`data-reduced-motion="true"`):** Respeta `prefers-reduced-motion` del sistema operativo y permite desactivar transiciones manualmente.
4. **Síntesis de voz (Web Speech API):** Lectura bajo demanda en español (`es-PE` / `es`) del resumen de la pantalla actual, indicadores visibles y mensajes importantes, con control explícito de inicio y detención. Se documenta claramente que **complementa y no sustituye** lectores dedicados como NVDA o JAWS.
5. **Navegación por teclado y foco visible:** Enlace "Saltar al contenido principal", cierre de modales/popovers con `Escape`, gestión de foco y anillos visibles (`--focus-ring-shadow`).
6. **Semántica ARIA y alternativas textuales:** `role="dialog"`, `role="tablist"`, `aria-live="polite"` para anuncios de estado y descripciones textuales `sr-only` para todos los gráficos SVG y de barras.

## 2. Aplicación de las Heurísticas de Usabilidad de Nielsen
| Heurística | Aplicación concreta en ESCALL Control |
| :--- | :--- |
| **1. Visibilidad del estado del sistema** | Breadcrumbs dinámicos, badges de estado, barra de progreso en generación documental, contador real en la campana y banners de Modo Demostración. |
| **2. Correspondencia con el mundo real** | Terminología exacta del sector cobranzas (cartera, cosecha, castigo, tipificación, promesa de pago, conciliación). |
| **3. Control y libertad del usuario** | Botones de cancelar/cerrar en todos los modales, tecla `Escape`, limpieza de filtros y restauración de preferencias. |
| **4. Consistencia y estándares** | Paleta ESCALL Perú unificada, tablas, pills de estado y patrones de botones idénticos en los 18 módulos. |
| **5. Prevención de errores** | Validación previa de columnas/filas antes de confirmar importaciones, validación de formularios y desactivación de usuarios en lugar de borrado irreversible. |
| **6. Reconocimiento antes que memorización** | Buscador global con sugerencias, catálogo visual de variables `${...}` copiables con un clic y perfiles demo etiquetados. |
| **7. Flexibilidad y eficiencia de uso** | Copiado rápido con Clipboard API, salto directo a Ficha 360° desde Gestiones/Promesas/Pagos y cambio de rol demostrativo en 1 clic. |
| **8. Diseño estético y minimalista** | Jerarquía limpia, tarjetas proporcionadas y ausencia de elementos decorativos distractores. |
| **9. Ayuda a reconocer y recuperarse de errores** | Mensajes claros ante credenciales inválidas, archivos con columnas faltantes, permisos rechazados o integraciones no configuradas (con opción de reintento local). |
| **10. Ayuda y documentación** | Indicaciones contextuales, placeholders descriptivos y documentación académica completa. |
