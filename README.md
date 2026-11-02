# ESCALL Control — Frontend Web Corporativo
**Sistema:** ESCALL Control · ESCALL Perú  
**Stack:** React 19 / TypeScript / Vite / Tailwind CSS v4  
**Repositorio:** `ilustroc/escall-control-frontend`  

---

## 1. Propósito y Contexto Operativo

**ESCALL Control** centraliza la supervisión, conciliación bancaria y auditoría operativa de cobranzas de **ESCALL Perú**. 

El sistema proporciona:
- Autenticación segura mediante Laravel Sanctum.
- Integración en tiempo real con la API REST del backend o modo demostrativo local.
- Directorio de clientes con Ficha 360°, cuentas activas y deudas desglosadas.
- Dashboard interactivo con indicadores operativos: Cobertura, Intensidad, Contactabilidad (CD/CI/IL/NC), Promesas y Recaudación.
- Monitor de efectividad horaria y comparativo de productividad por asesor.
- Módulo de promesas de pago con estados dinámicos y conciliación automática.
- Centro de control para supervisión de pipelines de staging y extracción programada cada 15 minutos desde `sp_gestiones`.
- Alertas operativas con confirmación (`ack`) y generación analítica de reportes en CSV (UTF-8 BOM).
- Gobernanza de cuentas de usuario y parámetros operativos.

---

## 2. Identidad Visual y Paleta Corporativa

ESCALL Control adopta la identidad visual oficial de **ESCALL Perú**:

- **Azul Principal (`#0035C8`):** Botones principales, estados activos, enlaces y series principales de gráficos.
- **Azul Oscuro (`#0022AC`):** Barra lateral (Sidebar), cabeceras y elementos estructurales.
- **Azul de Apoyo (`#0048E5`):** Estados de foco, acentos de interacción y resaltados.
- **Gris Corporativo (`#BCBCBC`):** Bordes secundarios, divisores y barras de desplazamiento.
- **Blanco (`#FFFFFF`):** Contenedores de tarjetas y fondos limpios de lectura.
- **Negro / Texto Oscuro (`#111111`):** Tipografía de títulos y datos de máximo contraste.

---

## 3. Matriz de Roles y Principio de Mínimo Privilegio

| Módulo / Funcionalidad | Administrador | Supervisor | Analista | Asesor |
| :--- | :---: | :---: | :---: | :---: |
| **Mi Dashboard Personal** | — | — | — | ✅ (Solo su cartera) |
| **Dashboard Operativo Global** | ✅ | ✅ | ✅ | ❌ |
| **Directorio de Clientes** | ✅ (Todos) | ✅ (Todos) | ✅ (Todos) | ✅ (Solo asignados) |
| **Ficha 360° de Cliente** | ✅ | ✅ | ✅ | ✅ (Solo asignados) |
| **Bitácora de Gestiones** | ✅ (Todas) | ✅ (Todas) | ✅ (Todas) | ✅ (Solo propias) |
| **Monitor Horario** | ✅ | ✅ | ✅ | ❌ |
| **Rendimiento de Asesores** | ✅ (Todos) | ✅ (Todos) | ✅ (Todos) | ✅ (Solo fila propia) |
| **Promesas de Pago** | ✅ (Todas) | ✅ (Todas) | ✅ (Todas) | ✅ (Solo cartera) |
| **Pagos y Conciliación** | ✅ | ✅ | ✅ | ✅ (Lectura cartera) |
| **Centro de Control / SP** | ✅ | ❌ | ✅ | ❌ |
| **Importación de Lotes** | ✅ | ❌ | ✅ | ❌ |
| **Reportes y Exportación** | ✅ | ✅ | ✅ | ✅ (Solo personal) |
| **Gestión de Usuarios** | ✅ | ❌ | ❌ | ❌ |
| **Parámetros del Sistema** | ✅ | ❌ | ❌ | ❌ |

---

## 4. Instalación y Ejecución

### Requisitos Previos
- **Node.js:** Versión 18 o superior (validado en Node v22).
- **npm:** Versión 9 o superior.

### Pasos de Configuración

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Configurar variables de entorno (`.env`):
   ```env
   # Conexión con Laravel Sanctum API
   VITE_API_BASE_URL=http://localhost:8000/api

   # Modo de operación:
   # 'true'  -> consume Laravel REST API con autenticación y base MySQL
   # 'false' -> modo demostrativo interactivo con almacenamiento local
   VITE_USE_API=true
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Compilar para producción:
   ```bash
   npm run build
   ```

5. Ejecutar la suite de pruebas automatizadas:
   ```bash
   npm test -- --run
   ```
