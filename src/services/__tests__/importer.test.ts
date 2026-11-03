import { describe, it, expect } from 'vitest';
import { parseCSVText, validateImportData, TEST_FILES_CSV } from '../importer';

describe('Motor de Importación y Validación CSV', () => {
  it('parsea texto CSV y extrae cabeceras correctamente', () => {
    const csv = 'DOCUMENTO,TITULAR,CEL\n12345678,Juan Perez,999888777';
    const parsed = parseCSVText(csv);

    expect(parsed.headers).toEqual(['DOCUMENTO', 'TITULAR', 'CEL']);
    expect(parsed.data.length).toBe(1);
    expect(parsed.data[0].DOCUMENTO).toBe('12345678');
  });

  it('detecta y reporta errores por fila y columna en asignaciones', () => {
    const parsed = parseCSVText(TEST_FILES_CSV.asignaciones_con_errores);
    const result = validateImportData('asignaciones', '202611', parsed.data);

    expect(result.totalRows).toBe(6);
    expect(result.issues.length).toBeGreaterThan(0);
    // Debe haber al menos filas observadas detectadas
    expect(result.observedRowsCount).toBeGreaterThan(0);

    // Comprobar que detecta el DOCUMENTO corto (Fila 3, DNI "1234")
    const dniIssue = result.issues.find(i => i.column === 'DOCUMENTO');
    expect(dniIssue).toBeDefined();

    // Comprobar que detecta monto no numérico
    const amountIssue = result.issues.find(i => i.column === 'DEUDA_TOTAL');
    expect(amountIssue).toBeDefined();
  });
});
