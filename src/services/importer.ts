import Papa from 'papaparse';
import { Customer, Interaction, Payment, ImportIssue, ImportBatch } from '../types';
import { storage } from './storage';

export interface ValidationResult {
  totalRows: number;
  validRowsCount: number;
  observedRowsCount: number;
  issues: ImportIssue[];
  validRecords: any[];
  headers: string[];
}

export function parseCSVFile(file: File): Promise<{ data: any[]; headers: string[]; errors: any[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (results) => {
        resolve({
          data: results.data,
          headers: results.meta.fields || [],
          errors: results.errors,
        });
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export function parseCSVText(csvText: string): { data: any[]; headers: string[]; errors: any[] } {
  const results = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });
  return {
    data: results.data,
    headers: results.meta.fields || [],
    errors: results.errors,
  };
}

// Columnas oficiales de asignación (exactamente 24)
export const OFFICIAL_ASSIGNMENT_COLUMNS = [
  'CADENA',
  'DOCUMENTO',
  'TITULAR',
  'AÑO_CASTIGO',
  'DPTO',
  'EDAD',
  'SEXO',
  'ESTADO_CIVIL',
  'SEGMENTO',
  'MC',
  'SITUACION',
  'MEJOR_REACCION',
  'CEL',
  'ULTIMA_GESTION',
  'CEL2',
  'MEJOR_GESTION',
  'CEL3',
  'ENTIDAD',
  'COSECHA',
  'CAPITAL',
  'INTERESES',
  'DEUDA_TOTAL',
  'ACUM_PAGO',
  'ESTADO_PAGO',
] as const;

// Validadores por tipo de archivo
export function validateImportData(
  fileType: 'asignaciones' | 'gestiones' | 'pagos',
  period: string,
  rows: any[]
): ValidationResult {
  const issues: ImportIssue[] = [];
  const validRecords: any[] = [];
  const portfolios = storage.getPortfolios();
  const validPortfolioIds = new Set(portfolios.map(p => p.id));
  const validPortfolioCodes = new Set(portfolios.map(p => p.code));
  const advisors = storage.getAdvisors();
  const validAdvisorCodes = new Set(advisors.map(a => a.code));
  const validAdvisorIds = new Set(advisors.map(a => a.id));

  rows.forEach((row, index) => {
    const rowNum = index + 2; // Fila 1 es cabecera en Excel/CSV
    let rowHasError = false;

    if (fileType === 'asignaciones') {
      // 24 columnas oficiales de asignación. No existen asesor_codigo, cartera_codigo ni direccion en el Excel.
      const docRaw = String(row.DOCUMENTO || row.documento || row.DNI || row.dni || '').trim();
      const titular = String(row.TITULAR || row.titular || row.NOMBRE || row.nombre || '').trim();
      const cadena = String(row.CADENA || row.cadena || row.CUENTA || row.cuenta || '').trim();
      const deudaRaw = String(row.DEUDA_TOTAL || row.deuda_total || row.DEUDA || row.deuda || '0').trim();
      const capitalRaw = String(row.CAPITAL || row.capital || '0').trim();
      const entidadRaw = String(row.ENTIDAD || row.entidad || '').trim();
      const estadoPagoRaw = String(row.ESTADO_PAGO || row.estado_pago || row.SITUACION || '').trim();
      const cel = String(row.CEL || row.cel || '').trim();
      const cel2 = String(row.CEL2 || row.cel2 || '').trim();
      const cel3 = String(row.CEL3 || row.cel3 || '').trim();
      const dpto = String(row.DPTO || row.dpto || '').trim();

      // Validación de DOCUMENTO obligatorio (mínimo 8 dígitos numéricos)
      if (!docRaw || docRaw.length < 8) {
        issues.push({
          row: rowNum,
          column: 'DOCUMENTO',
          fieldValue: docRaw || '(vacío)',
          errorMessage: 'El DOCUMENTO debe contener mínimo 8 dígitos numéricos.',
          severity: 'error',
        });
        rowHasError = true;
      }

      // Validación de TITULAR obligatorio (mínimo 3 caracteres)
      if (!titular || titular.length < 3) {
        issues.push({
          row: rowNum,
          column: 'TITULAR',
          fieldValue: titular || '(vacío)',
          errorMessage: 'El TITULAR es obligatorio y debe tener al menos 3 caracteres.',
          severity: 'error',
        });
        rowHasError = true;
      }

      // Validación de DEUDA_TOTAL numérico
      const numDeuda = parseFloat(deudaRaw.replace(/[^\d.-]/g, ''));
      if (isNaN(numDeuda) || numDeuda < 0) {
        issues.push({
          row: rowNum,
          column: 'DEUDA_TOTAL',
          fieldValue: deudaRaw || '(vacío)',
          errorMessage: 'Monto de DEUDA_TOTAL debe ser un valor numérico válido en Soles (PEN).',
          severity: 'error',
        });
        rowHasError = true;
      }

      // Nota: CEL, CEL2 y CEL3 son estrictamente opcionales. No emitir advertencias de columna faltante.
      // NO exigir asesor_codigo, cartera_codigo ni direccion.

      if (!rowHasError) {
        const docPadded = /^\d{1,8}$/.test(docRaw) ? docRaw.padStart(8, '0') : docRaw;
        const validObj = {
          CADENA: cadena || `CAD-${docPadded}`,
          DOCUMENTO: docPadded,
          TITULAR: titular,
          AÑO_CASTIGO: String(row.AÑO_CASTIGO || row['ANO_CASTIGO'] || ''),
          DPTO: dpto,
          EDAD: String(row.EDAD || ''),
          SEXO: String(row.SEXO || ''),
          ESTADO_CIVIL: String(row.ESTADO_CIVIL || ''),
          SEGMENTO: String(row.SEGMENTO || ''),
          MC: String(row.MC || ''),
          SITUACION: String(row.SITUACION || ''),
          MEJOR_REACCION: String(row.MEJOR_REACCION || ''),
          CEL: cel,
          ULTIMA_GESTION: String(row.ULTIMA_GESTION || ''),
          CEL2: cel2,
          MEJOR_GESTION: String(row.MEJOR_GESTION || ''),
          CEL3: cel3,
          ENTIDAD: entidadRaw,
          COSECHA: String(row.COSECHA || ''),
          CAPITAL: capitalRaw,
          INTERESES: String(row.INTERESES || '0'),
          DEUDA_TOTAL: numDeuda.toFixed(2),
          ACUM_PAGO: String(row.ACUM_PAGO || '0.00'),
          ESTADO_PAGO: estadoPagoRaw,
        };
        validRecords.push(validObj);
      }
    } else if (fileType === 'gestiones') {
      // dni_cliente, asesor_codigo, tipo_contacto, tipificacion, fecha_hora, canal
      const dni = String(row.dni_cliente || '').trim();
      const asesorCod = String(row.asesor_codigo || '').trim();
      const tipoContacto = String(row.tipo_contacto || '').toUpperCase().trim();
      const tipificacion = String(row.tipificacion || '').trim();
      const fechaHora = String(row.fecha_hora || '').trim();

      if (!dni || dni.length < 8) {
        issues.push({
          row: rowNum,
          column: 'dni_cliente',
          fieldValue: dni || '(vacío)',
          errorMessage: 'DNI inválido o incompleto.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!['CD', 'CI', 'NC'].includes(tipoContacto)) {
        issues.push({
          row: rowNum,
          column: 'tipo_contacto',
          fieldValue: tipoContacto || '(vacío)',
          errorMessage: "Tipo de contacto inválido. Debe ser 'CD', 'CI' o 'NC'.",
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!tipificacion) {
        issues.push({
          row: rowNum,
          column: 'tipificacion',
          fieldValue: '(vacío)',
          errorMessage: 'La tipificación de gestión es obligatoria.',
          severity: 'error',
        });
        rowHasError = true;
      }

      // Validar formato fecha_hora YYYY-MM-DD o DD/MM/YYYY
      if (!fechaHora || isNaN(Date.parse(fechaHora.replace('/', '-')))) {
        issues.push({
          row: rowNum,
          column: 'fecha_hora',
          fieldValue: fechaHora || '(vacío)',
          errorMessage: 'Fecha y hora con formato no reconocido (esperado: YYYY-MM-DD HH:mm).',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!rowHasError) {
        const foundAdvisor = advisors.find(a => a.code === asesorCod || a.id === asesorCod) || advisors[0];
        const interactionObj: Interaction = {
          id: `int-imp-${Date.now()}-${index}`,
          customerId: `cust-by-doc-${dni}`,
          customerName: `Cliente ${dni}`,
          customerDoc: dni,
          advisorId: foundAdvisor.id,
          advisorName: foundAdvisor.name,
          portfolioId: foundAdvisor.portfolioId,
          portfolioName: foundAdvisor.portfolioName,
          dateTime: fechaHora.includes('T') ? fechaHora : `${fechaHora.replace(' ', 'T')}:00`,
          contactType: tipoContacto as any,
          subContactType: tipoContacto === 'CD' ? 'CD+' : (tipoContacto === 'CI' ? 'CI' : 'NC_NO_CONTESTA'),
          typification: tipificacion,
          notes: String(row.observaciones || 'Gestión importada vía asistente CSV'),
          channel: 'Llamada Saliente',
          durationSeconds: 90,
          period,
        };
        validRecords.push(interactionObj);
      }

    } else if (fileType === 'pagos') {
      // dni_cliente, monto, fecha_pago, canal, nro_operacion
      const dni = String(row.dni_cliente || '').trim();
      const monto = String(row.monto || '').trim();
      const nroOp = String(row.nro_operacion || '').trim();
      const numMonto = parseFloat(monto.replace(/[^\d.-]/g, ''));

      if (!dni || dni.length < 8) {
        issues.push({
          row: rowNum,
          column: 'dni_cliente',
          fieldValue: dni || '(vacío)',
          errorMessage: 'DNI inválido.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (isNaN(numMonto) || numMonto <= 0) {
        issues.push({
          row: rowNum,
          column: 'monto',
          fieldValue: monto || '(vacío)',
          errorMessage: 'El monto pagado debe ser numérico mayor a cero.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!nroOp) {
        issues.push({
          row: rowNum,
          column: 'nro_operacion',
          fieldValue: '(vacío)',
          errorMessage: 'El número de operación es obligatorio para conciliación.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!rowHasError) {
        const paymentObj: Payment = {
          id: `pay-imp-${Date.now()}-${index}`,
          customerId: `cust-by-doc-${dni}`,
          customerName: `Cliente ${dni}`,
          customerDoc: dni,
          accountId: `acc-imp-${dni}`,
          portfolioId: portfolios[0].id,
          portfolioName: portfolios[0].name,
          amount: numMonto,
          paymentDate: String(row.fecha_pago || '2026-11-02'),
          channel: (['BCP', 'BBVA', 'Interbank', 'Banco de la Nación'].includes(row.canal) ? row.canal : 'BCP') as any,
          operationNumber: nroOp,
          reconciled: false,
          period,
        };
        validRecords.push(paymentObj);
      }
    }
  });

  const observedRowsCount = new Set(issues.map(i => i.row)).size;
  const validRowsCount = rows.length - observedRowsCount;

  return {
    totalRows: rows.length,
    validRowsCount,
    observedRowsCount,
    issues,
    validRecords,
    headers: rows[0] ? Object.keys(rows[0]) : [],
  };
}

// Plantillas de ejemplo para descarga
export const TEMPLATES_CSV = {
  asignaciones: `CADENA,DOCUMENTO,TITULAR,AÑO_CASTIGO,DPTO,EDAD,SEXO,ESTADO_CIVIL,SEGMENTO,MC,SITUACION,MEJOR_REACCION,CEL,ULTIMA_GESTION,CEL2,MEJOR_GESTION,CEL3,ENTIDAD,COSECHA,CAPITAL,INTERESES,DEUDA_TOTAL,ACUM_PAGO,ESTADO_PAGO\nCAD-00101,48729104,QUISPE FLORES JUAN CARLOS,2024,LIMA,38,M,SOLTERO,CASTIGO,NO,VIGENTE,CONTACTO CON TITULAR,987654321,2026-10-15,912345678,PROMESA DE PAGO,,BCP,202401,2500.00,350.00,2850.00,0.00,PENDIENTE\nCAD-00102,71928340,FLORES RAMIREZ MARIELA ROSA,2023,AREQUIPA,42,F,CASADA,PREVENTIVO,SI,VIGENTE,TITULAR CONFIRMA,971234567,2026-10-20,,,,BBVA,202303,5100.00,900.00,6000.00,500.00,PENDIENTE\nCAD-00103,10829374,RAMOS BENITEZ JORGE ALBERTO,2024,TRUJILLO,50,M,CASADO,CASTIGO,NO,VIGENTE,LLAMAR POR LA TARDE,954321987,2026-10-22,943210987,MENSAJE EN BUZON,,INTERBANK,202402,11200.00,1800.00,13000.00,1200.00,CONVENIO`,
  gestiones: `dni_cliente,asesor_codigo,tipo_contacto,tipificacion,fecha_hora,observaciones\n47829104,ASE-001,CD,Compromiso de Pago,2026-11-02 09:30,Titular confirma pago de cuota para el 5 de nov\n71928340,ASE-005,CI,Contacto con familiar,2026-11-02 10:15,Hermana atiende y transmitira mensaje de aviso\n10829374,ASE-008,NC,Buzon de voz,2026-11-02 11:00,Deriva a buzon automatico`,
  pagos: `dni_cliente,monto,fecha_pago,canal,nro_operacion\n47829104,450.00,2026-11-02,BCP,OP-992140\n71928340,820.00,2026-11-02,BBVA,OP-331042`,
};

// Archivos de prueba demostrativos con errores reales
export const TEST_FILES_CSV = {
  asignaciones_con_errores: `CADENA,DOCUMENTO,TITULAR,AÑO_CASTIGO,DPTO,EDAD,SEXO,ESTADO_CIVIL,SEGMENTO,MC,SITUACION,MEJOR_REACCION,CEL,ULTIMA_GESTION,CEL2,MEJOR_GESTION,CEL3,ENTIDAD,COSECHA,CAPITAL,INTERESES,DEUDA_TOTAL,ACUM_PAGO,ESTADO_PAGO\nCAD-00101,48729104,QUISPE FLORES JUAN CARLOS,2024,LIMA,38,M,SOLTERO,CASTIGO,NO,VIGENTE,CONTACTO CON TITULAR,987654321,2026-10-15,912345678,PROMESA DE PAGO,,BCP,202401,2500.00,350.00,2850.00,0.00,PENDIENTE\nCAD-00102,1234,FLORES RAMIREZ MARIELA ROSA,2023,AREQUIPA,42,F,CASADA,PREVENTIVO,SI,VIGENTE,TITULAR CONFIRMA,971234567,2026-10-20,,,,BBVA,202303,5100.00,900.00,6000.00,500.00,PENDIENTE\nCAD-00103,71928340,J,2024,LIMA,30,M,SOLTERO,CASTIGO,NO,VIGENTE,CONTESTA,987111222,2026-10-18,,,,BCP,202402,1200.00,150.00,1350.00,0.00,PENDIENTE\nCAD-00104,88371928,VARGAS MENDOZA DANIEL,2024,CUSCO,45,M,CASADO,CASTIGO,NO,VIGENTE,TITULAR,977665544,2026-10-25,,,,INTERBANK,202401,1500.00,200.00,NO_ES_NUMERO,0.00,PENDIENTE\nCAD-00105,,LOPEZ CASTILLO CARMEN,2024,PIURA,39,F,SOLTERA,CASTIGO,NO,VIGENTE,TITULAR,966554433,2026-10-26,,,,BCP,202401,2100.00,250.00,2350.00,0.00,PENDIENTE\nCAD-00106,49871234,MENDOZA ALBERTO CESAR,2024,TACNA,52,M,CASADO,CASTIGO,NO,VIGENTE,TITULAR,955443322,2026-10-27,,,,BBVA,202402,3200.00,400.00,3600.00,0.00,PENDIENTE`,
};

export function downloadCSV(filename: string, content: string): void {
  const bom = '\uFEFF';
  const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
