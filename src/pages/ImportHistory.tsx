import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { storage } from '../services/storage';
import { ImportBatch } from '../types';
import { isApiEnabled, importsApi } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { downloadCSV } from '../services/importer';
import {
  FileSpreadsheet,
  Download,
  Eye,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Clock,
  User,
} from 'lucide-react';

export const ImportHistory: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const highlightBatchId = searchParams.get('batchId');

  const batches = storage.getImportBatches();
  const [apiBatches, setApiBatches] = useState<ImportBatch[] | null>(null);

  useEffect(() => {
    if (isApiEnabled()) {
      importsApi.getImports().then(res => {
        if (res.data) {
          const mapped: ImportBatch[] = res.data.map(d => ({
            id: d.id,
            fileName: d.fileName,
            fileType: (d.fileType || 'asignaciones') as any,
            period: d.period,
            importedAt: d.importedAt || new Date().toISOString(),
            importedBy: d.importedBy || 'Sistema',
            totalRows: d.totalRows,
            validRows: d.validRows,
            observedRows: d.observedRows,
            status: d.status === 'completed' ? 'exitoso' : (d.status === 'observed' ? 'con_observaciones' : 'fallido'),
            sourceType: 'manual_csv',
            issues: [],
          }));
          setApiBatches(mapped);
        }
      }).catch(console.warn);
    }
  }, []);

  const effectiveBatches = apiBatches || batches;
  const [selectedBatch, setSelectedBatch] = useState<ImportBatch | null>(() => {
    if (highlightBatchId) {
      return (apiBatches || batches).find(b => b.id === highlightBatchId) || null;
    }
    return null;
  });

  const handleDownloadLog = (batch: ImportBatch) => {
    if (!batch.issues || batch.issues.length === 0) return;
    let csv = 'fila,columna,valor_recibido,severidad,motivo_observacion\n';
    batch.issues.forEach(iss => {
      csv += `${iss.row},"${iss.column}","${iss.fieldValue.replace(/"/g, '""')}","${iss.severity}","${iss.errorMessage.replace(/"/g, '""')}"\n`;
    });
    downloadCSV(`incidencias_${batch.fileName}_${Date.now()}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Historial de cargas
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            BitÃ¡cora de archivos importados, estado de validaciÃ³n e incidencias
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/cargas')}
          leftIcon={<UploadCloud className="w-4 h-4" />}
        >
          Nueva importaciÃ³n
        </Button>
      </div>

      {/* Main Batches Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lotes de InformaciÃ³n Registrados ({effectiveBatches.length})</CardTitle>
          <CardDescription>
            Haz clic en Â«Ver IncidenciasÂ» para revisar el detalle de filas observadas
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {effectiveBatches.length === 0 ? (
            <EmptyState
              title="Sin historial de cargas"
              description="AÃºn no se han ejecutado procesos de importaciÃ³n en el sistema."
              actionLabel="Importar Primer Archivo"
              onAction={() => navigate('/cargas')}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Lote / Archivo</th>
                    <th className="py-3 px-4">Tipo Datos</th>
                    <th className="py-3 px-4">Periodo</th>
                    <th className="py-3 px-4">Fecha y Hora</th>
                    <th className="py-3 px-4">Usuario Responsable</th>
                    <th className="py-3 px-4 text-right">Recibidas</th>
                    <th className="py-3 px-4 text-right">VÃ¡lidas</th>
                    <th className="py-3 px-4 text-right">Observadas</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {effectiveBatches.map(batch => (
                    <tr
                      key={batch.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        highlightBatchId === batch.id ? 'bg-amber-50/60 font-medium' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-900 block font-mono text-[11px]">
                          {batch.fileName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {batch.id}</span>
                      </td>
                      <td className="py-3 px-4 font-bold uppercase text-[10px] text-slate-600">
                        {batch.fileType}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium">{batch.period}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{batch.importedAt.replace('T', ' ').slice(0, 16)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>{batch.importedBy}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900">{batch.totalRows}</td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-600">{batch.validRows}</td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {batch.observedRows > 0 ? (
                          <span className="text-rose-600 font-bold">{batch.observedRows}</span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {batch.status === 'exitoso' ? (
                          <Badge variant="success" size="sm">Exitoso</Badge>
                        ) : (
                          <Badge variant="warning" size="sm">Observaciones</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {batch.issues && batch.issues.length > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs text-blue-600 hover:text-blue-800 p-1"
                              title="Ver detalle de incidencias"
                              onClick={() => setSelectedBatch(batch)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          {batch.issues && batch.issues.length > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs text-slate-500 hover:text-slate-800 p-1"
                              title="Descargar CSV de incidencias"
                              onClick={() => handleDownloadLog(batch)}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Detalle de Incidencias */}
      {selectedBatch && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedBatch(null)}
          title={`Detalle de Observaciones: ${selectedBatch.fileName}`}
          description={`Lote ID: ${selectedBatch.id} Â· ${selectedBatch.issues?.length || 0} observaciones detectadas`}
          maxWidth="2xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadLog(selectedBatch)}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Descargar Observaciones (CSV)
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedBatch(null)}>
                Cerrar
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-3 gap-3 text-xs text-center">
              <div>
                <span className="text-slate-500 block">Total Recibidas</span>
                <span className="text-base font-bold text-slate-800">{selectedBatch.totalRows}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Persistidas (VÃ¡lidas)</span>
                <span className="text-base font-bold text-emerald-600">{selectedBatch.validRows}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Aisladas (Observadas)</span>
                <span className="text-base font-bold text-rose-600">{selectedBatch.observedRows}</span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-72 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-50 text-slate-600 font-semibold uppercase text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Fila</th>
                    <th className="py-2.5 px-3">Columna</th>
                    <th className="py-2.5 px-3">Valor</th>
                    <th className="py-2.5 px-3">Motivo de la ObservaciÃ³n</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedBatch.issues?.map((iss, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-mono font-bold text-slate-800">Fila {iss.row}</td>
                      <td className="py-2 px-3 font-mono font-semibold text-rose-700">{iss.column}</td>
                      <td className="py-2 px-3 font-mono text-slate-600">{iss.fieldValue}</td>
                      <td className="py-2 px-3 text-slate-700 font-medium">{iss.errorMessage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
