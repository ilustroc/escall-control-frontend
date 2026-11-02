import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import {
  parseCSVFile,
  parseCSVText,
  validateImportData,
  ValidationResult,
  TEMPLATES_CSV,
  TEST_FILES_CSV,
  downloadCSV,
} from '../services/importer';
import { isApiEnabled, importsApi } from '../services/api';
import { ImportBatch } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import {
  UploadCloud,
  FileCheck,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  FileText,
  Sparkles,
  Info,
} from 'lucide-react';

export const Imports: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Wizard state: 1 a 6
  const [step, setStep] = useState<number>(1);
  const [fileType, setFileType] = useState<'asignaciones' | 'gestiones' | 'pagos'>('asignaciones');
  const [period, setPeriod] = useState<string>('202611');

  // File state
  const [fileName, setFileName] = useState<string>('');
  const [rawRows, setRawRows] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdBatch, setCreatedBatch] = useState<ImportBatch | null>(null);

  // Manejador de subida de archivo
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    try {
      const parsed = await parseCSVFile(file);
      setRawRows(parsed.data);
      setHeaders(parsed.headers);
      setIsProcessing(false);
      setStep(3); // Pasar a vista previa
    } catch (err) {
      setIsProcessing(false);
      alert('Error al leer el archivo CSV. AsegÃºrate de que sea un archivo delimitado por comas vÃ¡lido.');
    }
  };

  // Carga rÃ¡pida de archivos de prueba demostrativos
  const handleLoadDemoFile = (type: 'valido' | 'con_errores') => {
    setIsProcessing(true);
    let csvContent = '';
    let fName = '';

    if (type === 'valido') {
      csvContent = TEMPLATES_CSV[fileType];
      fName = `${fileType}_oficial_valido_demo.csv`;
    } else {
      csvContent = TEST_FILES_CSV.asignaciones_con_errores;
      fName = 'asignaciones_con_errores_demostrativas.csv';
      setFileType('asignaciones');
    }

    setTimeout(() => {
      const parsed = parseCSVText(csvContent);
      setFileName(fName);
      setRawRows(parsed.data);
      setHeaders(parsed.headers);
      setIsProcessing(false);
      setStep(3);
    }, 300);
  };

  // Ejecutar validaciÃ³n (Paso 3 -> 4)
  const handleValidate = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const result = validateImportData(fileType, period, rawRows);
      setValidationResult(result);
      setIsProcessing(false);
      setStep(4);
    }, 400);
  };

  // Descargar bitÃ¡cora de observaciones CSV
  const handleDownloadObservations = () => {
    if (!validationResult || validationResult.issues.length === 0) return;
    let csv = 'fila,columna,valor_recibido,severidad,motivo_observacion\n';
    validationResult.issues.forEach(iss => {
      csv += `${iss.row},"${iss.column}","${iss.fieldValue.replace(/"/g, '""')}","${iss.severity}","${iss.errorMessage.replace(/"/g, '""')}"\n`;
    });
    downloadCSV(`observaciones_${fileName}_${Date.now()}.csv`, csv);
  };

  // Confirmar y persistir registros válidos (Paso 5 -> 6)
  const handleConfirmImport = () => {
    if (!validationResult) return;
    setIsProcessing(true);

    if (isApiEnabled()) {
      const call = fileType === 'pagos'
        ? importsApi.importPayments({ content: rawRows.map(r => Object.values(r).join(';')).join('\n'), period, fileName })
        : importsApi.importAssignments({ content: rawRows.map(r => Object.values(r).join(';')).join('\n'), period, fileName });

      call.then(res => {
        const newBatch: ImportBatch = {
          id: res.data.id,
          fileName: res.data.fileName,
          fileType,
          period: res.data.period,
          importedAt: res.data.importedAt || new Date().toISOString(),
          importedBy: `${currentUser?.name || 'Analista'} (${currentUser?.role || 'analista'})`,
          totalRows: res.data.totalRows,
          validRows: res.data.validRows,
          observedRows: res.data.observedRows,
          status: res.data.status === 'completed' ? 'exitoso' : 'con_observaciones',
          sourceType: 'manual_csv',
          issues: validationResult.issues,
        };
        storage.addImportBatch(newBatch);
        setCreatedBatch(newBatch);
        setStep(6);
      }).catch(err => {
        alert('Error al procesar en servidor: ' + err.message);
      }).finally(() => {
        setIsProcessing(false);
      });
      return;
    }

    setTimeout(() => {
      // Persistir registros vÃ¡lidos en base segÃºn tipo
      if (fileType === 'asignaciones') {
        storage.addCustomers(validationResult.validRecords);
      } else if (fileType === 'gestiones') {
        storage.addInteractions(validationResult.validRecords);
      } else if (fileType === 'pagos') {
        storage.addPayments(validationResult.validRecords);
      }

      // Crear batch
      const newBatch: ImportBatch = {
        id: `bat-${Date.now()}`,
        fileName,
        fileType,
        period,
        importedAt: new Date().toISOString(),
        importedBy: `${currentUser?.name || 'Analista'} (${currentUser?.role || 'analista'})`,
        totalRows: validationResult.totalRows,
        validRows: validationResult.validRowsCount,
        observedRows: validationResult.observedRowsCount,
        status: validationResult.observedRowsCount === 0 ? 'exitoso' : 'con_observaciones',
        sourceType: 'manual_csv',
        issues: validationResult.issues,
      };

      storage.addImportBatch(newBatch);
      setCreatedBatch(newBatch);
      setIsProcessing(false);
      setStep(6);
    }, 700);
  };

  const resetWizard = () => {
    setStep(1);
    setFileName('');
    setRawRows([]);
    setHeaders([]);
    setValidationResult(null);
    setCreatedBatch(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Carga de archivos
            </h1>
            <Badge variant="default">ValidaciÃ³n previa</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Ingesta de lotes con validaciÃ³n fila por fila y detecciÃ³n de observaciones
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/historial-cargas')}
          leftIcon={<FileSpreadsheet className="w-4 h-4" />}
        >
          Historial de cargas
        </Button>
      </div>

      {/* Wizard Progress Stepper */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
          {[
            { num: 1, title: '1. Tipo y Periodo' },
            { num: 2, title: '2. Archivo CSV' },
            { num: 3, title: '3. PrevisualizaciÃ³n' },
            { num: 4, title: '4. ValidaciÃ³n' },
            { num: 5, title: '5. ConfirmaciÃ³n' },
            { num: 6, title: '6. Resultado' },
          ].map(s => (
            <div
              key={s.num}
              className={`p-2 rounded-lg border font-medium transition-all ${
                step === s.num
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : step > s.num
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-50 text-slate-400 border-slate-200'
              }`}
            >
              <div className="text-[11px] truncate">{s.title}</div>
            </div>
          ))}
        </div>
      </div>

      {/* PASO 1: Tipo y Periodo */}
      {step === 1 && (
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div>
              <CardTitle>Paso 1: Selecciona el Tipo de InformaciÃ³n y Periodo</CardTitle>
              <CardDescription>
                Define quÃ© conjunto de datos deseas procesar para la homologaciÃ³n operativa
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Tipo de Archivo a Importar:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setFileType('asignaciones')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    fileType === 'asignaciones'
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="font-bold text-sm text-slate-900 block">Asignaciones</span>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Carteras, deudores, cuentas y asignaciÃ³n a asesores.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setFileType('gestiones')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    fileType === 'gestiones'
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="font-bold text-sm text-slate-900 block">Gestiones</span>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Contactos CD / CI / NC, llamadas y tipificaciones.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setFileType('pagos')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    fileType === 'pagos'
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <span className="font-bold text-sm text-slate-900 block">Pagos</span>
                  <span className="text-xs text-slate-500 mt-1 block">
                    Abonos bancarios, operaciones y conciliaciÃ³n con PDP.
                  </span>
                </button>
              </div>
            </div>

            <div>
              <Select
                label="Periodo Operativo (YYYYMM)"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                helperText="Periodo contable al que se imputarÃ¡n los registros vÃ¡lidos"
              >
                <option value="202611">202611 â€” Noviembre 2026 (Corte Vigente)</option>
                <option value="202610">202610 â€” Octubre 2026 (HistÃ³rico)</option>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <span className="text-xs text-slate-500">Paso 1 de 6</span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStep(2)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Continuar al Paso 2
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* PASO 2: Archivo CSV */}
      {step === 2 && (
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div>
              <CardTitle>Paso 2: Adjunta el Archivo CSV</CardTitle>
              <CardDescription>
                Carga tu archivo CSV local o utiliza una muestra de prueba
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Drag & Drop Box */}
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-blue-500 transition-colors bg-slate-50/50">
              <UploadCloud className="w-12 h-12 text-blue-600 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-slate-800">
                Selecciona tu archivo CSV desde tu computadora
              </h4>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Formato admitido: CSV UTF-8 separado por comas (mÃ¡x. 10 MB)
              </p>

              <label className="inline-block cursor-pointer">
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <span className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm transition-colors">
                  Examinar Archivo...
                </span>
              </label>
            </div>

            {/* Archivos muestra de validaciÃ³n */}
            <div className="p-4 bg-slate-100/70 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0035C8]" />
                Archivos muestra para validaciÃ³n
              </span>
              <p className="text-xs text-slate-600 mb-3">
                Puedes verificar el motor de validaciÃ³n con datos muestra:
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleLoadDemoFile('valido')}
                  leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                >
                  Cargar muestra vÃ¡lida
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs border-amber-300 text-amber-900 bg-amber-50/50 hover:bg-amber-100"
                  onClick={() => handleLoadDemoFile('con_errores')}
                  leftIcon={<AlertTriangle className="w-4 h-4 text-amber-600" />}
                >
                  Cargar muestra con observaciones
                </Button>
              </div>
            </div>

            {/* Descarga de plantilla */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>Â¿Necesitas el formato oficial?</span>
              <button
                type="button"
                onClick={() => downloadCSV(`plantilla_${fileType}.csv`, TEMPLATES_CSV[fileType])}
                className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar Plantilla CSV Oficial</span>
              </button>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              AtrÃ¡s
            </Button>
            <span className="text-xs text-slate-500">Paso 2 de 6</span>
          </CardFooter>
        </Card>
      )}

      {/* PASO 3: Vista Previa y Mapeo */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Paso 3: Vista Previa y Mapeo de Columnas</CardTitle>
              <CardDescription>
                Archivo: <strong className="text-slate-800 font-mono">{fileName}</strong> ({rawRows.length} filas detectadas)
              </CardDescription>
            </div>
            <Badge variant="info">PrevisualizaciÃ³n Staging</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-slate-600">
              Verifica que las columnas del archivo coincidan con la estructura requerida antes de someterlas a la validaciÃ³n exhaustiva de reglas de negocio:
            </p>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3">#</th>
                    {headers.map(h => (
                      <th key={h} className="py-2.5 px-3 whitespace-nowrap font-mono">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rawRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-mono text-slate-400">{idx + 1}</td>
                      {headers.map(h => (
                        <td key={h} className="py-2 px-3 font-mono text-slate-800 whitespace-nowrap">
                          {String(row[h] || 'â€”')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {rawRows.length > 5 && (
              <p className="text-[11px] text-slate-400 italic text-right">
                Mostrando las primeras 5 filas de muestra de un total de {rawRows.length} registros.
              </p>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" onClick={() => setStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Cambiar Archivo
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleValidate}
              isLoading={isProcessing}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Validar Reglas de Negocio
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* PASO 4: ValidaciÃ³n Fila por Fila */}
      {step === 4 && validationResult && (
        <Card className="border-t-4 border-t-blue-600">
          <CardHeader>
            <div>
              <CardTitle>Paso 4: AuditorÃ­a y ValidaciÃ³n de Calidad</CardTitle>
              <CardDescription>
                Resultados del anÃ¡lisis sintÃ¡ctico y semÃ¡ntico aplicado a cada registro
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* KPI Strip of Validation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500 uppercase block">Total Filas Recibidas</span>
                <span className="text-2xl font-bold text-slate-900 mt-1 block">{validationResult.totalRows}</span>
                <span className="text-[11px] text-slate-400">100% analizadas</span>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-xs font-semibold text-emerald-800 uppercase block">Filas VÃ¡lidas</span>
                <span className="text-2xl font-bold text-emerald-700 mt-1 block">{validationResult.validRowsCount}</span>
                <span className="text-[11px] text-emerald-600 font-semibold">
                  {((validationResult.validRowsCount / validationResult.totalRows) * 100).toFixed(1)}% tasa de Ã©xito
                </span>
              </div>

              <div className="p-4 bg-rose-50 rounded-xl border border-rose-200">
                <span className="text-xs font-semibold text-rose-800 uppercase block">Filas Observadas</span>
                <span className="text-2xl font-bold text-rose-700 mt-1 block">{validationResult.observedRowsCount}</span>
                <span className="text-[11px] text-rose-600 font-semibold">
                  {validationResult.issues.length} incidencias detectadas
                </span>
              </div>
            </div>

            {/* Desglose de Errores si existen */}
            {validationResult.issues.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Incidencias Detectadas por Fila y Columna:</span>
                  </h4>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadObservations}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50"
                  >
                    Descargar Observaciones (CSV)
                  </Button>
                </div>

                <div className="overflow-x-auto border border-rose-200 rounded-xl max-h-60 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-rose-50 text-rose-900 font-semibold uppercase tracking-wider text-[11px]">
                      <tr className="border-b border-rose-200">
                        <th className="py-2.5 px-3">Fila Excel</th>
                        <th className="py-2.5 px-3">Columna</th>
                        <th className="py-2.5 px-3">Valor Recibido</th>
                        <th className="py-2.5 px-3">Motivo de la ObservaciÃ³n</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100 bg-white">
                      {validationResult.issues.map((iss, idx) => (
                        <tr key={idx} className="hover:bg-rose-50/30">
                          <td className="py-2 px-3 font-mono font-bold text-slate-800">Fila {iss.row}</td>
                          <td className="py-2 px-3 font-mono font-semibold text-rose-700">{iss.column}</td>
                          <td className="py-2 px-3 font-mono text-slate-600">{iss.fieldValue}</td>
                          <td className="py-2 px-3 text-rose-800 font-medium">{iss.errorMessage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">PolÃ­tica Idempotente y de Aislamiento:</span> Las filas observadas <strong>no contaminarÃ¡n la base de datos</strong>. Se guardarÃ¡n en la bitÃ¡cora para su correcciÃ³n. Si avanzas, solo se persistirÃ¡n las <strong>{validationResult.validRowsCount} filas vÃ¡lidas</strong>.
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold block">Â¡Archivo 100% Conforme!</span>
                  Todas las cabeceras, formatos de DNI, catÃ¡logos de cartera, asesores y montos han sido validados con Ã©xito.
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" onClick={() => setStep(3)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Volver a PrevisualizaciÃ³n
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setStep(5)}
              disabled={validationResult.validRowsCount === 0}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Continuar a ConfirmaciÃ³n ({validationResult.validRowsCount} vÃ¡lidas)
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* PASO 5: ConfirmaciÃ³n */}
      {step === 5 && validationResult && (
        <Card className="max-w-xl mx-auto">
          <CardHeader>
            <div>
              <CardTitle>Paso 5: Confirmar Ingesta en Staging</CardTitle>
              <CardDescription>
                Revisa el resumen final antes de actualizar el catÃ¡logo operativo
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-slate-600">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Archivo:</span>
                <span className="font-semibold text-slate-800">{fileName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">MÃ³dulo destino:</span>
                <span className="font-semibold uppercase text-slate-800">{fileType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Periodo imputado:</span>
                <span className="font-mono font-bold text-slate-800">{period}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Registros a persistir:</span>
                <span className="font-bold text-emerald-600">{validationResult.validRowsCount} registros vÃ¡lidos</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Registros omitidos/observados:</span>
                <span className="font-bold text-rose-600">{validationResult.observedRowsCount} registros con error</span>
              </div>
            </div>

            <p className="text-slate-500 leading-relaxed">
              Al confirmar, los registros vÃ¡lidos se incorporarÃ¡n inmediatamente al CRM para que los supervisores y analistas puedan visualizarlos en el Dashboard, Ficha de Clientes y Reportes.
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" onClick={() => setStep(4)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              AtrÃ¡s
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={handleConfirmImport}
              isLoading={isProcessing}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Confirmar e Importar Ahora
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* PASO 6: Resultado */}
      {step === 6 && createdBatch && (
        <Card className="max-w-xl mx-auto border-t-4 border-t-emerald-500 text-center">
          <CardContent className="p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Â¡Carga Procesada Exitosamente!
            </h2>

            <p className="text-xs text-slate-600 max-w-md mx-auto">
              El lote ha sido registrado en el repositorio con ID <strong className="font-mono">{createdBatch.id}</strong>.
              Se procesaron <strong>{createdBatch.validRows} registros vÃ¡lidos</strong> para el periodo {createdBatch.period}.
            </p>

            {createdBatch.observedRows > 0 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 text-left max-w-md mx-auto">
                <span className="font-semibold block">Nota sobre observaciones:</span>
                Las {createdBatch.observedRows} filas observadas quedaron registradas en la bitÃ¡cora del Centro de Control para su posterior reprocesamiento.
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={resetWizard}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Realizar Otra Carga
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/historial-cargas')}
                leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
              >
                Ver Historial de Cargas
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/dashboard')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Ir al Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
