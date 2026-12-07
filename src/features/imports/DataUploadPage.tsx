import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { DEMO_PORTFOLIOS } from '../../mocks/centralDemoData';
import { useAppRouter } from '../../router/RouterContext';
import type { ImportErrorDetail, ImportJobRecord, ImportType } from '../../types/domain';
import { downloadCsvFile, parseImportFile } from '../../utils/fileParsers';
import type { ParsedTableResult } from '../../utils/fileParsers';
import type { Session } from '../auth/demoAuth';

const REQUIRED_COLUMNS: Record<ImportType, string[]> = {
  Asignaciones: ['DOCUMENTO', 'NOMBRE_CLIENTE', 'CODIGO_OPERACION', 'CARTERA'],
  Pagos: ['DOCUMENTO', 'CODIGO_OPERACION', 'FECHA_PAGO', 'MONTO', 'REFERENCIA'],
};

interface ValidationSummary {
  fileName: string;
  format: 'CSV' | 'XLSX';
  parsed: ParsedTableResult;
  missingColumns: string[];
  validCount: number;
  observedCount: number;
  duplicateCount: number;
  errors: ImportErrorDetail[];
}

export function DataUploadPage({ session }: { session: Session }) {
  const { addImportJob } = useDemoStore();
  const { navigate } = useAppRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [importType, setImportType] = useState<ImportType>('Asignaciones');
  const [portfolio, setPortfolio] = useState<string>(DEMO_PORTFOLIOS[0]);
  const [period, setPeriod] = useState<string>('2026-12');
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [validation, setValidation] = useState<ValidationSummary | null>(null);
  const [completedJob, setCompletedJob] = useState<ImportJobRecord | null>(null);

  const validateFile = async (file: File) => {
    setParsing(true);
    setParseError('');
    setCompletedJob(null);
    try {
      const parsed = await parseImportFile(file);
      const upperHeaders = parsed.headers.map((h) => h.trim().toUpperCase());
      const required = REQUIRED_COLUMNS[importType];
      const missingColumns = required.filter((col) => !upperHeaders.includes(col));

      const errors: ImportErrorDetail[] = [];
      missingColumns.forEach((col) => {
        errors.push({
          row: 1,
          column: 'ENCABEZADOS',
          message: `Falta la columna obligatoria ${col}.`,
        });
      });

      let validCount = 0;
      let observedCount = 0;
      let duplicateCount = 0;
      const seenKeys = new Set<string>();

      if (missingColumns.length === 0) {
        parsed.rows.forEach((row, index) => {
          const rowNum = index + 2;
          const getCol = (name: string) => {
            const key = Object.keys(row).find((k) => k.trim().toUpperCase() === name);
            return key ? (row[key] ?? '').trim() : '';
          };

          const dni = getCol('DOCUMENTO');
          const op = getCol('CODIGO_OPERACION');
          let rowHasError = false;

          if (!dni || !/^\d{8,12}$/.test(dni)) {
            errors.push({
              row: rowNum,
              column: 'DOCUMENTO',
              message: `DNI inválido o vacío ("${dni || 'vacío'}").`,
            });
            rowHasError = true;
          }
          if (!op) {
            errors.push({
              row: rowNum,
              column: 'CODIGO_OPERACION',
              message: 'Código de operación vacío.',
            });
            rowHasError = true;
          }

          if (importType === 'Pagos') {
            const monto = Number(getCol('MONTO').replace(',', '.'));
            const ref = getCol('REFERENCIA');
            if (!getCol('MONTO') || Number.isNaN(monto) || monto <= 0) {
              errors.push({
                row: rowNum,
                column: 'MONTO',
                message: `Monto inválido ("${getCol('MONTO')}").`,
              });
              rowHasError = true;
            }
            if (ref) {
              if (seenKeys.has(ref)) {
                duplicateCount += 1;
                errors.push({
                  row: rowNum,
                  column: 'REFERENCIA',
                  message: `Referencia duplicada detectada en el archivo (${ref}).`,
                });
                rowHasError = true;
              } else {
                seenKeys.add(ref);
              }
            }
          } else {
            const key = `${dni}-${op}`;
            if (dni && op) {
              if (seenKeys.has(key)) {
                duplicateCount += 1;
                errors.push({
                  row: rowNum,
                  column: 'CODIGO_OPERACION',
                  message: `Registro duplicado para DNI ${dni} y operación ${op}.`,
                });
                rowHasError = true;
              } else {
                seenKeys.add(key);
              }
            }
          }

          if (rowHasError) observedCount += 1;
          else validCount += 1;
        });
      } else {
        observedCount = parsed.rows.length;
      }

      setValidation({
        fileName: file.name,
        format: parsed.format,
        parsed,
        missingColumns,
        validCount,
        observedCount,
        duplicateCount,
        errors,
      });
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : 'No se pudo procesar el archivo seleccionado.'
      );
      setValidation(null);
    } finally {
      setParsing(false);
    }
  };

  const handleDownloadTemplate = () => {
    if (importType === 'Asignaciones') {
      downloadCsvFile(
        'plantilla_asignaciones_escall_demo.csv',
        ['DOCUMENTO', 'NOMBRE_CLIENTE', 'CODIGO_OPERACION', 'CARTERA', 'DEUDA_TOTAL'],
        [
          ['90000010', 'ALVAREZ GOMEZ PEDRO DEMO', 'DEMO-OP-00910', portfolio, '4250.00'],
          ['90000011', 'MENDOZA RUIZ CARLA DEMO', 'DEMO-OP-00911', portfolio, '6800.50'],
        ]
      );
    } else {
      downloadCsvFile(
        'plantilla_pagos_escall_demo.csv',
        ['DOCUMENTO', 'CODIGO_OPERACION', 'FECHA_PAGO', 'MONTO', 'REFERENCIA'],
        [
          ['90000001', 'DEMO-OP-00101', '2026-12-07', '350.00', 'REF-DEMO-7701'],
          ['90000004', 'DEMO-OP-00401', '2026-12-07', '500.00', 'REF-DEMO-7702'],
        ]
      );
    }
  };

  const handleConfirmImport = () => {
    if (!validation) return;
    const status =
      validation.missingColumns.length > 0
        ? 'Fallido'
        : validation.observedCount > 0
        ? 'Con observaciones'
        : 'Completado';

    const job: ImportJobRecord = {
      id: `imp-${Date.now()}`,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      fileName: validation.fileName,
      importType,
      portfolio,
      period,
      responsibleUser: session.name,
      totalRows: validation.parsed.totalRawRows,
      validRows: validation.validCount,
      observedRows: validation.observedCount,
      duplicateRows: validation.duplicateCount,
      status,
      observations:
        status === 'Completado'
          ? 'Archivo validado sin observaciones.'
          : `${validation.errors.length} observación(es) detectada(s) en la validación.`,
      errors: validation.errors,
      isDemo: true,
    };

    addImportJob(job);
    setCompletedJob(job);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Carga de datos</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={handleDownloadTemplate}
          >
            <Icon name="download" width={16} height={16} />
            <span>Descargar plantilla ({importType})</span>
          </button>
          <button
            type="button"
            className="btn-secondary-outline"
            onClick={() => navigate('/historial-importaciones')}
          >
            <Icon name="history" width={16} height={16} />
            <span>Historial</span>
          </button>
        </div>
      </header>

      <section className="module-toolbar-card" aria-label="Configuración de importación">
        <div className="toolbar-filters-row">
          <label className="filter-field">
            <span>Tipo de importación</span>
            <select
              value={importType}
              onChange={(e) => {
                setImportType(e.target.value as ImportType);
                setValidation(null);
                setCompletedJob(null);
              }}
            >
              <option value="Asignaciones">Asignaciones</option>
              <option value="Pagos">Pagos</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Cartera destino</span>
            <select value={portfolio} onChange={(e) => setPortfolio(e.target.value)}>
              {DEMO_PORTFOLIOS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Periodo</span>
            <input
              type="month"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            />
          </label>
        </div>

        <p className="cell-subtext" style={{ marginTop: 8 }}>
          Columnas requeridas para <strong>{importType}</strong>:{' '}
          <code>{REQUIRED_COLUMNS[importType].join(', ')}</code>
        </p>
      </section>

      {/* Drag & Drop Zone */}
      <section className="module-card">
        <div
          className={`upload-dropzone ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void validateFile(dropped);
          }}
        >
          <span className="upload-dropzone-icon" aria-hidden="true">
            <Icon name="upload" width={28} height={28} />
          </span>
          <h3>Arrastra un archivo CSV o XLSX aquí</h3>
          <p>Formatos aceptados: .csv y .xlsx.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx"
            className="sr-only"
            aria-label="Seleccionar archivo CSV o XLSX"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void validateFile(file);
            }}
          />
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => fileInputRef.current?.click()}
            disabled={parsing}
          >
            {parsing ? 'Procesando archivo…' : 'Seleccionar archivo CSV / XLSX'}
          </button>
        </div>

        {parseError && (
          <div className="inline-feedback inline-feedback--error" role="alert">
            <Icon name="alertCircle" width={16} height={16} />
            <span>{parseError}</span>
          </div>
        )}
      </section>

      {/* Validation & Preview */}
      {validation && (
        <section className="module-card" aria-labelledby="import-preview-title">
          <div className="module-card-header">
            <div>
              <h2 id="import-preview-title" className="module-card-title">
                Validación y vista previa: {validation.fileName}
              </h2>
              <p className="module-card-subtitle">
                Formato detectado: {validation.format} · Encabezados: {validation.parsed.headers.join(', ')}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary-action"
              onClick={handleConfirmImport}
              disabled={Boolean(completedJob)}
            >
              <Icon name="check" width={16} height={16} />
              <span>{completedJob ? 'Importación registrada' : 'Confirmar importación'}</span>
            </button>
          </div>

          <div className="detail-grid-4">
            <div className="mini-stat-box">
              <span>Registros encontrados</span>
              <strong>{validation.parsed.totalRawRows}</strong>
            </div>
            <div className="mini-stat-box">
              <span>Registros válidos</span>
              <strong style={{ color: 'var(--color-success)' }}>{validation.validCount}</strong>
            </div>
            <div className="mini-stat-box">
              <span>Registros observados</span>
              <strong style={{ color: 'var(--color-warning)' }}>{validation.observedCount}</strong>
            </div>
            <div className="mini-stat-box">
              <span>Duplicados detectados</span>
              <strong style={{ color: 'var(--color-error)' }}>{validation.duplicateCount}</strong>
            </div>
          </div>

          {validation.errors.length > 0 && (
            <div className="inline-feedback inline-feedback--error" role="alert">
              <div>
                <strong>Observaciones de validación ({validation.errors.length}):</strong>
                <ul className="compact-error-list">
                  {validation.errors.slice(0, 6).map((err, i) => (
                    <li key={`${err.row}-${err.column}-${i}`}>
                      Fila {err.row} ({err.column}): {err.message}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {validation.parsed.rows.length > 0 && (
            <div className="table-scroll-wrap" style={{ marginTop: 14 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {validation.parsed.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {validation.parsed.rows.slice(0, 8).map((row, idx) => (
                    <tr key={idx}>
                      {validation.parsed.headers.map((h) => (
                        <td key={h}>{row[h] || '—'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {completedJob && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>
            Proceso <strong>{completedJob.id}</strong> registrado con estado{' '}
            <strong>{completedJob.status}</strong>. Ya puedes consultarlo en{' '}
            <button
              type="button"
              className="table-action-link"
              onClick={() => navigate('/historial-importaciones')}
            >
              Historial de importaciones
            </button>
            .
          </span>
        </div>
      )}
    </div>
  );
}
