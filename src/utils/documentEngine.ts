import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

export const DYNAMIC_TEMPLATE_VARIABLES = [
  { token: '${cliente_nombre}', label: 'Nombre completo del cliente', example: 'VALVERDE TORRES CARLOS ALBERTO' },
  { token: '${cliente_dni}', label: 'DNI del cliente', example: '90000001' },
  { token: '${operacion}', label: 'Código de operación', example: 'DEMO-OP-00101' },
  { token: '${cartera}', label: 'Cartera asignada', example: 'CARTERA DEMO A' },
  { token: '${asesor}', label: 'Asesor responsable', example: 'Asesor Demo 01 (Asignado)' },
  { token: '${saldo_pendiente}', label: 'Saldo pendiente reportado', example: 'S/ 12,150.50' },
  { token: '${monto_pagado}', label: 'Monto de pago registrado', example: 'S/ 450.00' },
  { token: '${fecha_pago}', label: 'Fecha del pago', example: '2026-10-15' },
  { token: '${fecha_generacion}', label: 'Fecha y hora de generación', example: '2026-12-07 13:15' },
  { token: '${usuario_generador}', label: 'Usuario que genera el documento', example: 'Administrador de prueba' },
] as const;

/**
 * Lee un archivo Word (.docx) real mediante JSZip y extrae las variables ${...}
 * detectadas en word/document.xml, además de devolver su base64 para demostración local.
 */
export async function inspectDocxTemplateFile(file: File): Promise<{
  variables: string[];
  base64: string;
  previewText: string;
}> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('El archivo seleccionado no es un documento Word (.docx) válido.');
  }

  const xml = await docXmlFile.async('string');
  // Unir texto para detectar variables incluso si Word las dividió en runs XML
  const plainText = xml
    .replace(/<w:p[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();

  const matches = plainText.match(/\$\{[a-zA-Z0-9_]+\}/g) ?? [];
  const uniqueVars = Array.from(new Set(matches));

  // Convertir ArrayBuffer a base64
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);

  return {
    variables: uniqueVars,
    base64,
    previewText: plainText.slice(0, 600),
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Genera un archivo Word (.docx) real.
 * - Si existe un .docx base subido por el usuario, reemplaza las variables en word/document.xml conservando la estructura.
 * - Si es una plantilla base del prototipo, genera un .docx OOXML válido completo con JSZip.
 */
export async function generateLocalDocxBlob(params: {
  title: string;
  code: string;
  documentType: string;
  templateName: string;
  variables: Record<string, string>;
  docxBase64?: string;
}): Promise<Blob> {
  if (params.docxBase64) {
    const binary = atob(params.docxBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const zip = await JSZip.loadAsync(bytes.buffer);
    const docXmlFile = zip.file('word/document.xml');
    if (docXmlFile) {
      let xml = await docXmlFile.async('string');
      Object.entries(params.variables).forEach(([key, val]) => {
        const token = key.startsWith('${') ? key : `\${${key}}`;
        xml = xml.split(token).join(escapeXml(val));
      });
      zip.file('word/document.xml', xml);
    }
    return await zip.generateAsync({
      type: 'blob',
      mimeType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  }

  // Crear un paquete .docx OOXML mínimo pero 100% válido y abrible en Microsoft Word / LibreOffice
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  const rowsXml = Object.entries(params.variables)
    .map(
      ([k, v]) =>
        `<w:p><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escapeXml(
          k
        )}: </w:t></w:r><w:r><w:t>${escapeXml(v)}</w:t></w:r></w:p>`
    )
    .join('\n');

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="0035C8"/></w:rPr><w:t>ESCALL PERU — ESCALL CONTROL</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/></w:rPr><w:t>${escapeXml(params.title)}</w:t></w:r></w:p>
    <w:p><w:r><w:t>Código: ${escapeXml(params.code)} | Tipo: ${escapeXml(params.documentType)} | Plantilla: ${escapeXml(params.templateName)}</w:t></w:r></w:p>
    <w:p><w:r><w:rPr><w:i/><w:color w:val="64748B"/></w:rPr><w:t>Documento generado por el Motor Local Demostrativo (JSZip DOCX). En producción será procesado por PHPWord en Laravel.</w:t></w:r></w:p>
    <w:p><w:r><w:t></w:t></w:r></w:p>
    ${rowsXml}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`
  );

  return await zip.generateAsync({
    type: 'blob',
    mimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

/**
 * Genera un PDF real corporativo mediante jsPDF (Motor Local Demostrativo).
 * Diferenciado explícitamente de la conversión remota mediante iLovePDF API.
 */
export function generateLocalPdfBlob(params: {
  title: string;
  code: string;
  documentType: string;
  templateName: string;
  variables: Record<string, string>;
  tableHeaders?: string[];
  tableRows?: string[][];
}): Blob {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Encabezado corporativo azul ESCALL (#0035C8)
  doc.setFillColor(0, 53, 200);
  doc.rect(0, 0, 210, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('ESCALL CONTROL', 16, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Plataforma de Supervisión y Gestión de Cobranzas — ESCALL Perú', 16, 21);

  doc.setFontSize(8.5);
  doc.text(`Código: ${params.code}`, 194, 14, { align: 'right' });
  doc.text(`Formato: PDF (Motor local jsPDF)`, 194, 21, { align: 'right' });

  // Banner demostrativo explícito
  doc.setFillColor(227, 238, 255);
  doc.roundedRect(16, 36, 178, 12, 2, 2, 'F');
  doc.setTextColor(0, 34, 172);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'MODO DEMOSTRATIVO LOCAL — Generado con jsPDF usando datos ficticios (no proviene de iLovePDF API).',
    20,
    43.5
  );

  // Título del documento
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(params.title, 16, 58);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Tipo documental: ${params.documentType}   |   Plantilla base: ${params.templateName}`,
    16,
    65
  );

  doc.setDrawColor(226, 232, 240);
  doc.line(16, 69, 194, 69);

  // Sección de variables reemplazadas
  let y = 77;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(0, 53, 200);
  doc.text('Detalle de información del documento', 16, y);
  y += 7;

  doc.setFontSize(9.5);
  Object.entries(params.variables).forEach(([key, value]) => {
    if (y > 265) {
      doc.addPage();
      y = 22;
    }
    const cleanLabel = key.replace(/^\$\{|\}$/g, '').replace(/_/g, ' ').toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${cleanLabel}:`, 16, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(value || 'Sin información', 120);
    doc.text(wrapped, 72, y);
    y += Math.max(6.5, wrapped.length * 5.2);
  });

  // Tabla opcional (útil para reportes)
  if (params.tableHeaders && params.tableRows && params.tableRows.length > 0) {
    y += 6;
    if (y > 240) {
      doc.addPage();
      y = 22;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(0, 53, 200);
    doc.text('Registros incluidos en el reporte', 16, y);
    y += 6;

    const colCount = params.tableHeaders.length;
    const colWidth = 178 / colCount;

    doc.setFillColor(245, 247, 251);
    doc.rect(16, y - 4, 178, 7, 'F');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    params.tableHeaders.forEach((h, i) => {
      doc.text(String(h).slice(0, 22), 18 + i * colWidth, y + 0.5);
    });
    y += 6.5;

    doc.setFont('helvetica', 'normal');
    params.tableRows.slice(0, 24).forEach((row) => {
      if (y > 272) {
        doc.addPage();
        y = 22;
      }
      row.forEach((cell, i) => {
        doc.text(String(cell ?? '—').slice(0, 24), 18 + i * colWidth, y);
      });
      y += 5.5;
    });
  }

  // Pie de página
  doc.setDrawColor(226, 232, 240);
  doc.line(16, 280, 194, 280);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'ESCALL Control · Prototipo Académico IHM · Datos sintéticos de demostración',
    16,
    286
  );
  doc.text(
    `Generado: ${new Date().toLocaleString('es-PE')}`,
    194,
    286,
    { align: 'right' }
  );

  return doc.output('blob');
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
