# ESCALL CONTROL — REGLAS DE NEGOCIO E INDICADORES OPERATIVOS
**Proyecto Académico:** Interacción Hombre-Máquina (IHM) — UTP  
**Fuente Base:** Anexo B de la Especificación de Proyecto  
**Versión:** 1.0 · Noviembre de 2026  

---

## 1. Definición Formal de Fórmulas e Indicadores

### 1.1 Cobertura de Cartera (`cobertura`)
- **Fórmula:**  
  $$\text{Cobertura (\%)} = \left(\frac{\text{Clientes Únicos Gestionados}}{\text{Clientes Únicos Asignados}}\right) \times 100$$
- **Unidad de análisis:** Cliente único con DNI registrado en la cartera activa.
- **Ámbito temporal:** Periodo mensual de corte (ej. `202611`).
- **Control de excepciones:** Si $\text{Clientes Asignados} = 0$, el sistema retorna `0.0%`, previniendo valores `NaN` o divisiones por cero.
- **Meta operativa sugerida:** $\ge 85.0\%$.

### 1.2 Intensidad Operativa (`intensidad`)
- **Fórmula:**  
  $$\text{Intensidad} = \frac{\text{Total de Gestiones Realizadas}}{\text{Clientes Únicos Gestionados}}$$
- **Significado:** Promedio de intentos y comunicaciones realizadas sobre cada cliente que recibió al menos un contacto.
- **Denominador adoptado:** El informe propone como denominador *Clientes Únicos Gestionados*. (*Nota de IHM: se documenta como hipótesis de implementación a validar frente a la alternativa de Clientes Asignados*).
- **Control de excepciones:** Si $\text{Clientes Gestionados} = 0$, retorna `0.0`.
- **Umbral de baja intensidad:** $< 2.0$ gestiones por cliente gestionado.

### 1.3 Contactabilidad Total (`contactabilidad`)
- **Fórmula:**  
  $$\text{Contactabilidad (\%)} = \left(\frac{\text{Registros CD} + \text{Registros CI}}{\text{Registros CD} + \text{Registros CI} + \text{Registros NC}}\right) \times 100$$
- **Significado:** Proporción de llamadas en las que se logró interactuar con el titular o un tercero válido respecto al total de intentos marcados.
- **Meta operativa:** $\ge 35.0\%$.

### 1.4 Distribución de Tipificaciones (%CD, %CI, %NC)
- **Contacto Directo (%CD):**  
  $$\%CD = \left(\frac{\text{Registros CD}}{\text{Total Clasificados}}\right) \times 100$$
  - Subcategoría **CD+**: Titular contactado con acuerdo formal de pago (genera una Promesa de Pago - PDP).
  - Subcategoría **CD-**: Titular contactado sin acuerdo (falta de liquidez, renuencia o reclamo).
- **Contacto Indirecto (%CI):** Llamada atendida por familiar, cónyuge o tercero facultado que recibe el recado.
- **No Contacto (%NC):** Llamada fallida por buzón de voz, tono ocupado, corte o número fuera de servicio.

### 1.5 Clientes Sin Gestión (`clientes_sin_gestion`)
- **Fórmula:**  
  $$\text{Clientes Sin Gestión} = \text{Clientes Únicos Asignados} - \text{Clientes Únicos Gestionados}$$
- **Propósito en Flujo A:** Permite al supervisor filtrar y listar inmediatamente la lista nominal de deudores desatendidos para reasignación o alerta al asesor.

### 1.6 Cumplimiento de Promesas de Pago (`cumplimiento_PDP`)
- **Fórmula:**  
  $$\text{Cumplimiento PDP (\%)} = \left(\frac{\text{PDP Cumplidas}}{\text{PDP Evaluables}}\right) \times 100$$
- **Definición de PDP Evaluable:** Aquellas cuyo vencimiento es igual o anterior a la fecha de corte (`cumplida`, `vencida`, `incumplida`), excluyendo compromisos futuros `vigentes`.
- **Criterio de cumplimiento:** Una PDP se marca `cumplida` cuando se asocia a un abono bancario igual o mayor al monto pactado dentro del plazo de tolerancia.

### 1.7 Tasa de Carga Válida (`tasa_carga_valida`)
- **Fórmula:**  
  $$\text{Tasa de Válidos (\%)} = \left(\frac{\text{Filas Válidas}}{\text{Total Filas Recibidas}}\right) \times 100$$
- **Mecanismo:** Validación previa en staging antes de la inserción física.

---

## 2. Catálogo de Carteras de Demostración

1. **Cartera A — Banca Consumo & Tarjetas (`CART-CONS-A`):**
   - Tramo de mora temprano: 30 a 90 días de atraso.
   - Enfoque: Alta intensidad de llamadas diarias y compromisos rápidos de pago.
2. **Cartera B — Préstamos Personales (`CART-PERS-B`):**
   - Tramo de mora intermedio: 91 a 180 días de atraso.
   - Enfoque: Negociación de refinanciamientos y compromisos fraccionados.
3. **Cartera C — Pymes & Microempresas (`CART-PYME-C`):**
   - Tramo de mora tardío: > 180 días de atraso y créditos comerciales.
   - Enfoque: Cobranza prejudicial, visitas y saldos mayores.

---

## 3. Delimitaciones y Reglas Hipotéticas para la Demostración

> [!NOTE]
> Las siguientes reglas se documentan formalmente como decisiones de modelado funcional para la demo académica:
> 1. **Idempotencia de clientes:** La combinación de `documentNumber` (DNI) y `period` define la clave lógica. Si un cliente reaparece en una carga posterior, sus datos se actualizan sin duplicar el registro.
> 2. **Días de gracia de promesas:** Se ha configurado una tolerancia de 2 días calendario posteriores a la fecha pactada antes de que el monitor marque la promesa como formalmente vencida.
> 3. **Ausencia de Telefonía Real:** La plataforma no realiza llamadas reales ni integra protocolo CTI/SIP. Toda métrica de duración y llamada proviene de los lotes importados.

---

## 4. Reglas de Aislamiento y Matriz de Roles

### 4.1 Unificación de Gerencia y Administrador
- Se elimina el rol independiente **Gerencia**.
- El rol **Administrador** asume tanto las funciones de gobernanza y control de accesos (`/administracion/*`) como la consulta de indicadores agregados y exportación de reportes ejecutivos previamente exclusivos de Gerencia.

### 4.2 Rol Asesor y Principio de Mínimo Privilegio
- **Aislamiento de Información:** Un usuario con rol `asesor` está vinculado biunívocamente a un identificador de asesor (`advisorId`, por ejemplo `adv-01` · Ana Mendoza Chávez).
- **Consultas Restringidas:** Todas las consultas en Dashboard, Directorio de Clientes, Bitácora de Gestiones, Promesas y Alertas están acotadas a su `advisorId`.
- **Protección contra Alteración de Parámetros:** Si un asesor intenta consultar un cliente ajeno mediante la URL `/clientes/:id` o alterar el parámetro `advisorId` en la cadena de consulta, el sistema deniega el acceso mediante la pantalla de *Acceso Restringido* (`AccessDenied`).
- **Módulos Bloqueados:** El asesor no tiene acceso a módulos de configuración, administración de usuarios, importaciones masivas (Wizard/Staging), historial de cargas ni reportes corporativos generales.

### 4.3 Advertencia sobre Seguridad en Entorno Demostrativo
> [!WARNING]
> Dado que la arquitectura actual de ESCALL Control opera como un frontend interactivo con almacenamiento en cliente (`localStorage`), las restricciones de navegación y filtrado son reglas de negocio a nivel de interfaz de usuario (UI/UX). Se documenta formalmente que **no constituyen seguridad de producción**. En un entorno productivo empresarial, la separación de carteras debe estar blindada a nivel de API backend con tokens firmados (JWT) y consultas SQL parametrizadas con Row-Level Security (RLS).
