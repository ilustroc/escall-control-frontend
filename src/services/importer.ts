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
      // Campos requeridos: dni_cliente, nombre_completo, telefono, cartera_codigo, asesor_codigo, deuda_total
      const dni = String(row.dni_cliente || '').trim();
      const nombre = String(row.nombre_completo || '').trim();
      const carteraCod = String(row.cartera_codigo || '').trim();
      const asesorCod = String(row.asesor_codigo || '').trim();
      const deuda = String(row.deuda_total || '').trim();

      if (!dni || dni.length < 8 || !/^\d+$/.test(dni)) {
        issues.push({
          row: rowNum,
          column: 'dni_cliente',
          fieldValue: dni || '(vacío)',
          errorMessage: 'El DNI debe contener mínimo 8 dígitos numéricos.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!nombre || nombre.length < 3) {
        issues.push({
          row: rowNum,
          column: 'nombre_completo',
          fieldValue: nombre || '(vacío)',
          errorMessage: 'El nombre completo es obligatorio y debe tener al menos 3 caracteres.',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!carteraCod || (!validPortfolioCodes.has(carteraCod) && !validPortfolioIds.has(carteraCod))) {
        issues.push({
          row: rowNum,
          column: 'cartera_codigo',
          fieldValue: carteraCod || '(vacío)',
          errorMessage: `Cartera '${carteraCod}' no existe en el catálogo del sistema.`,
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!asesorCod || (!validAdvisorCodes.has(asesorCod) && !validAdvisorIds.has(asesorCod))) {
        issues.push({
          row: rowNum,
          column: 'asesor_codigo',
          fieldValue: asesorCod || '(vacío)',
          errorMessage: `Código de asesor '${asesorCod}' no registrado o inactivo.`,
          severity: 'error',
        });
        rowHasError = true;
      }

      const numDeuda = parseFloat(deuda.replace(/[^\d.-]/g, ''));
      if (isNaN(numDeuda) || numDeuda <= 0) {
        issues.push({
          row: rowNum,
          column: 'deuda_total',
          fieldValue: deuda || '(vacío)',
          errorMessage: 'Monto de deuda debe ser un valor numérico positivo en Soles (PEN).',
          severity: 'error',
        });
        rowHasError = true;
      }

      if (!rowHasError) {
        const foundPortfolio = portfolios.find(p => p.code === carteraCod || p.id === carteraCod) || portfolios[0];
        const foundAdvisor = advisors.find(a => a.code === asesorCod || a.id === asesorCod) || advisors[0];
        const customerObj: Customer = {
          id: `cust-imp-${Date.now()}-${index}`,
          documentNumber: dni,
          documentType: 'DNI',
          fullName: nombre,
          phone: String(row.telefono || '999000111'),
          email: `${dni}@importado-demo.pe`,
          city: 'Lima',
          address: String(row.direccion || 'Dirección registrada en carga'),
          assignedAdvisorId: foundAdvisor.id,
          assignedAdvisorName: foundAdvisor.name,
          portfolioId: foundPortfolio.id,
          portfolioName: foundPortfolio.name,
          period,
          totalDebt: numDeuda,
          accounts: [
            {
              id: `acc-imp-${Date.now()}-${index}`,
              accountNumber: `CTA-IMP-${dni.slice(-4)}`,
              customerId: `cust-imp-${Date.now()}-${index}`,
              portfolioId: foundPortfolio.id,
              portfolioName: foundPortfolio.name,
              totalDebt: numDeuda,
              capitalDebt: Math.round(numDeuda * 0.85),
              daysPastDue: 45,
              status: 'activo',
            },
          ],
        };
        validRecords.push(customerObj);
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
  asignaciones: `dni_cliente,nombre_completo,telefono,cartera_codigo,asesor_codigo,deuda_total,direccion\n47829104,Carlos Enrique Quispe,987654321,CART-CONS-A,ASE-001,3450.00,Av. Brasil 1420 Jesus Maria\n71928340,Mariela Rosa Flores,971234567,CART-PERS-B,ASE-005,6200.00,Av. Benavides 450 Miraflores\n10829374,Jorge Alberto Ramos,954321987,CART-PYME-C,ASE-008,12500.00,Av. Arequipa 2200 Lince`,
  gestiones: `dni_cliente,asesor_codigo,tipo_contacto,tipificacion,fecha_hora,observaciones\n47829104,ASE-001,CD,Compromiso de Pago,2026-11-02 09:30,Titular confirma pago de cuota para el 5 de nov\n71928340,ASE-005,CI,Contacto con familiar,2026-11-02 10:15,Hermana atiende y transmitira mensaje de aviso\n10829374,ASE-008,NC,Buzon de voz,2026-11-02 11:00,Deriva a buzon automatico`,
  pagos: `dni_cliente,monto,fecha_pago,canal,nro_operacion\n47829104,450.00,2026-11-02,BCP,OP-992140\n71928340,820.00,2026-11-02,BBVA,OP-331042`,
};

// Archivos de prueba demostrativos con errores reales
export const TEST_FILES_CSV = {
  asignaciones_con_errores: `dni_cliente,nombre_completo,telefono,cartera_codigo,asesor_codigo,deuda_total,direccion\n47829104,Carlos Enrique Quispe,987654321,CART-CONS-A,ASE-001,3450.00,Av. Brasil 1420 Jesus Maria\n1234,Mariela Rosa Flores,971234567,CART-PERS-B,ASE-005,6200.00,Av. Benavides 450 Miraflores\n71928340,J,954321987,CART-CONS-A,ASE-001,1500.00,Av. Arequipa 2200 Lince\n82910293,Roberto Sanchez,999112233,CART-INVENTADA,ASE-001,2400.00,Calle Los Pinos 120\n99201928,Julia Mendoza,988776655,CART-CONS-A,ASE-999,3100.00,Jr. Cuzco 330\n88371928,Daniel Vargas,977665544,CART-CONS-A,ASE-001,NO_ES_NUMERO,Av. Grau 500`,
};

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
