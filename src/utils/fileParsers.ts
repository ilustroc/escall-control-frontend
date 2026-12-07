import JSZip from 'jszip';

export interface ParsedTableResult {
  headers: string[];
  rows: Record<string, string>[];
  format: 'CSV' | 'XLSX';
  totalRawRows: number;
}

/**
 * Parser CSV real (soporta delimitador coma o punto y coma y comillas escapadas).
 */
export function parseCsvText(text: string): ParsedTableResult {
  const cleanText = text.replace(/^\uFEFF/, '').trim();
  if (!cleanText) {
    return { headers: [], rows: [], format: 'CSV', totalRawRows: 0 };
  }

  const lines = cleanText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { headers: [], rows: [], format: 'CSV', totalRawRows: 0 };
  }

  const firstLine = lines[0];
  const delimiter =
    (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0)
      ? ';'
      : ',';

  const splitLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitLine(lines[i]);
    if (cells.every((c) => c === '')) continue;
    const rowObj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rowObj[h] = cells[idx] ?? '';
    });
    rows.push(rowObj);
  }

  return { headers, rows, format: 'CSV', totalRawRows: rows.length };
}

function colLettersToIndex(letters: string): number {
  let idx = 0;
  for (let i = 0; i < letters.length; i += 1) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

/**
 * Parser XLSX real basado en JSZip + DOMParser (lee xl/sharedStrings.xml y xl/worksheets/sheet1.xml).
 * Permite leer hojas Excel estándar sin librerías con vulnerabilidades en npm audit.
 */
export async function parseXlsxFile(file: File): Promise<ParsedTableResult> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const parser = new DOMParser();

  // 1. Leer sharedStrings si existe
  const sharedStrings: string[] = [];
  const ssFile = zip.file('xl/sharedStrings.xml');
  if (ssFile) {
    const ssXml = await ssFile.async('string');
    const ssDoc = parser.parseFromString(ssXml, 'application/xml');
    const siNodes = ssDoc.getElementsByTagName('si');
    for (let i = 0; i < siNodes.length; i += 1) {
      const tNodes = siNodes[i].getElementsByTagName('t');
      let combined = '';
      for (let j = 0; j < tNodes.length; j += 1) {
        combined += tNodes[j].textContent ?? '';
      }
      sharedStrings.push(combined.trim());
    }
  }

  // 2. Leer primera hoja disponible
  const sheetFile =
    zip.file('xl/worksheets/sheet1.xml') ??
    Object.values(zip.files).find(
      (f) => f.name.startsWith('xl/worksheets/sheet') && f.name.endsWith('.xml')
    );

  if (!sheetFile) {
    throw new Error('El archivo XLSX no contiene una hoja de cálculo válida (sheet1.xml).');
  }

  const sheetXml = await sheetFile.async('string');
  const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');
  const rowNodes = sheetDoc.getElementsByTagName('row');

  const matrix: string[][] = [];
  for (let r = 0; r < rowNodes.length; r += 1) {
    const rowArr: string[] = [];
    const cNodes = rowNodes[r].getElementsByTagName('c');
    for (let c = 0; c < cNodes.length; c += 1) {
      const cell = cNodes[c];
      const ref = cell.getAttribute('r') ?? '';
      const colMatch = ref.match(/^([A-Z]+)/);
      const colIdx = colMatch ? colLettersToIndex(colMatch[1]) : c;
      const cellType = cell.getAttribute('t');
      const vNode = cell.getElementsByTagName('v')[0];
      const isNode = cell.getElementsByTagName('is')[0];

      let val = '';
      if (cellType === 's' && vNode) {
        const ssIdx = Number(vNode.textContent);
        val = Number.isNaN(ssIdx) ? '' : sharedStrings[ssIdx] ?? '';
      } else if (cellType === 'inlineStr' && isNode) {
        val = (isNode.textContent ?? '').trim();
      } else if (vNode) {
        val = (vNode.textContent ?? '').trim();
      }
      rowArr[colIdx] = val;
    }
    if (rowArr.some((v) => (v ?? '').trim() !== '')) {
      matrix.push(rowArr);
    }
  }

  if (matrix.length === 0) {
    return { headers: [], rows: [], format: 'XLSX', totalRawRows: 0 };
  }

  const headers = matrix[0].map((h) => (h ?? '').trim());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < matrix.length; i += 1) {
    const rowObj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) rowObj[h] = (matrix[i][idx] ?? '').trim();
    });
    rows.push(rowObj);
  }

  return { headers: headers.filter(Boolean), rows, format: 'XLSX', totalRawRows: rows.length };
}

export async function parseImportFile(file: File): Promise<ParsedTableResult> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.txt')) {
    const text = await file.text();
    return parseCsvText(text);
  }
  if (lower.endsWith('.xlsx')) {
    return parseXlsxFile(file);
  }
  throw new Error('Formato no soportado. Seleccione un archivo .CSV o .XLSX válido.');
}

export function downloadCsvFile(
  fileName: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
): void {
  const escapeCell = (val: string | number | null | undefined) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",;\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
