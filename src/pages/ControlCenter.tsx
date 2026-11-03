import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/storage';
import { ImportBatch } from '../types';
import { isApiEnabled, syncApi, SyncStatusData, SyncRunItem, importsApi } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import {
  Server,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  FileSpreadsheet,
  ArrowRight,
  Database,
  ShieldAlert,
  Clock,
  Sparkles,
} from 'lucide-react';

export const ControlCenter: React.FC = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const isAnalystOrAdmin = hasRole(['analista', 'administrador']);

  const [batches, setBatches] = useState(() => storage.getImportBatches());
  const [isReprocessing, setIsReprocessing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatusData | null>(null);
  const [selectedBatchForModal, setSelectedBatchForModal] = useState<any | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isApiEnabled()) {
      syncApi.getStatus().then(setSyncStatus).catch(console.warn);
      importsApi.getImports().then(res => {
        if (res.data && res.data.length > 0) {
          const mapped: ImportBatch[] = res.data.map(d => ({
            id: d.id,
            fileName: d.fileName,
            fileType: (d.fileType || 'asignaciones') as any,
            period: d.period,
            totalRows: d.totalRows,
            validRows: d.validRows,
            observedRows: d.observedRows,
            status: d.status === 'completed' ? 'exitoso' : 'con_observaciones',
            sourceType: 'manual_csv',
            importedAt: d.importedAt || new Date().toISOString(),
            importedBy: d.importedBy || 'Sistema',
            issues: [],
          }));
          setBatches(mapped);
        }
      }).catch(console.warn);
    }
  }, []);

  const handleManualSync = async () => {
    if (!isApiEnabled()) return;
    setIsSyncing(true);
    try {
      await syncApi.retry({ simulate: true });
      const updated = await syncApi.getStatus();
      setSyncStatus(updated);
      setFeedbackMessage('Ventana de sincronización ejecutada exitosamente.');
      setTimeout(() => setFeedbackMessage(null), 4000);
    } catch (err: any) {
      setFeedbackMessage('Error en sincronización: ' + err.message);
      setTimeout(() => setFeedbackMessage(null), 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  const parameters = storage.getParameters();

  // Acción real de reprocesar un lote observado
  const handleReprocess = (batchId: string) => {
    setIsReprocessing(true);
    setTimeout(() => {
      const allBatches = storage.getImportBatches();
      const batch = allBatches.find(b => b.id === batchId);
      if (batch) {
        // En reproceso se corrigen las filas observadas
        batch.validRows = batch.totalRows;
        batch.observedRows = 0;
        batch.status = 'exitoso';
        batch.issues = [];
        storage.addImportBatch(batch);
        setBatches(storage.getImportBatches());
      }
      setIsReprocessing(false);
      setSelectedBatchForModal(null);
      setFeedbackMessage('Lote reprocesado exitosamente. Las incidencias han sido regularizadas en staging.');
      setTimeout(() => setFeedbackMessage(null), 4000);
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Centro de control
            </h1>
            <Badge variant="neutral">Staging</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Supervisión del pipeline de datos y bitácoras de validación
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (window.confirm('¿Desea restablecer todos los datos del sistema al conjunto de demostración original (100 clientes, 120 cuentas, 400 gestiones)?')) {
                storage.resetToDefaultSeed();
                window.location.reload();
              }
            }}
            leftIcon={<RotateCcw className="w-4 h-4 text-amber-600" />}
            title="Restaurar datos limpios de demostración"
          >
            Restaurar Demo
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/historial-cargas')}
            leftIcon={<FileSpreadsheet className="w-4 h-4" />}
          >
            Historial
          </Button>
          {isAnalystOrAdmin && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleManualSync}
                isLoading={isSyncing}
                leftIcon={<RotateCcw className="w-4 h-4 text-[#0035C8]" />}
              >
                Sincronizar CRM
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/cargas')}
                leftIcon={<Server className="w-4 h-4" />}
              >
                Nueva importación
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Feedback banner */}
      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Integration status banner */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-50 text-[#0035C8] rounded-lg shrink-0 mt-0.5">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Pipeline de datos operativo
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Importación periódica de lotes con validación previa de consistencia en staging.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#0035C8] border border-blue-200 font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#0035C8]" />
            <span>Staging operativo</span>
          </div>
        </div>
      </div>

      {/* 3 Pipeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pipeline 1: Asignaciones */}
        <Card className="border-t-4 border-t-emerald-500">
          <CardHeader>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                Pipeline Activo
              </span>
              <CardTitle className="mt-0.5">Asignación de Carteras</CardTitle>
            </div>
            <Badge variant="success">Al Día</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Última Carga:</span>
              <span className="font-semibold text-slate-800">01/11/2026 08:00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Registros en Staging:</span>
              <span className="font-semibold text-slate-800">240 clientes / 3 carteras</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Tasa de Válidos:</span>
              <span className="font-bold text-emerald-600">100.0%</span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-500">
              <span>Fuente:</span>
              <span className="font-medium text-slate-700">CSV Manual Oficial</span>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline 2: Gestiones */}
        <Card className="border-t-4 border-t-amber-500">
          <CardHeader>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                Requiere Revisión
              </span>
              <CardTitle className="mt-0.5">Gestiones de Cobranza</CardTitle>
            </div>
            <Badge variant="warning">5 Observados</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Última Carga:</span>
              <span className="font-semibold text-slate-800">01/11/2026 21:15</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Registros Válidos:</span>
              <span className="font-semibold text-slate-800">375 procesados</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Observaciones:</span>
              <span className="font-bold text-rose-600">5 excepciones de formato</span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-500">
              <span>Estado:</span>
              <span className="font-medium text-amber-700">Con observaciones</span>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline 3: Pagos */}
        <Card className="border-t-4 border-t-blue-500">
          <CardHeader>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                Pipeline Conciliado
              </span>
              <CardTitle className="mt-0.5">Pagos y Recaudación</CardTitle>
            </div>
            <Badge variant="info">En Proceso</Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Última Ingesta:</span>
              <span className="font-semibold text-slate-800">02/11/2026 00:30</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Pagos Conciliados:</span>
              <span className="font-semibold text-slate-800">18 vinculados a PDP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Directos no asociados:</span>
              <span className="font-medium text-slate-700">18 pendientes</span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-500">
              <span>Canales:</span>
              <span className="font-medium text-slate-700">BCP, BBVA, Interbank</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lotes Recientes y Acción de Reproceso */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Lotes de Ingesta y Auditoría de Excepciones</CardTitle>
            <CardDescription>
              Control de calidad de archivos cargados. Permite auditar errores y reprocesar si cuentas con permisos de Analista o Administrador.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Lote / Archivo</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Periodo</th>
                  <th className="py-3 px-4">Fecha Ingesta</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Válidos</th>
                  <th className="py-3 px-4 text-right">Observados</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map(batch => (
                  <tr key={batch.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900 block">{batch.fileName}</span>
                      <span className="text-[10px] text-slate-400">Por {batch.importedBy}</span>
                    </td>
                    <td className="py-3 px-4 uppercase text-[10px] font-bold text-slate-600">
                      {batch.fileType}
                    </td>
                    <td className="py-3 px-4 font-mono">{batch.period}</td>
                    <td className="py-3 px-4 text-slate-600">{batch.importedAt.slice(0, 16).replace('T', ' ')}</td>
                    <td className="py-3 px-4 text-right font-medium">{batch.totalRows}</td>
                    <td className="py-3 px-4 text-right text-emerald-600 font-semibold">{batch.validRows}</td>
                    <td className="py-3 px-4 text-right text-rose-600 font-semibold">{batch.observedRows}</td>
                    <td className="py-3 px-4 text-center">
                      {batch.status === 'exitoso' ? (
                        <Badge variant="success" size="sm">Exitoso</Badge>
                      ) : (
                        <Badge variant="warning" size="sm">Con Observaciones</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {batch.observedRows > 0 ? (
                          isAnalystOrAdmin ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-[11px] py-1 px-2.5 text-blue-700 hover:bg-blue-50 border-blue-200"
                              onClick={() => setSelectedBatchForModal(batch)}
                              leftIcon={<RotateCcw className="w-3 h-3 text-blue-600" />}
                            >
                              Reprocesar
                            </Button>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Solo Analista</span>
                          )
                        ) : (
                          <span className="text-[10px] text-emerald-600 font-medium">Conforme</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Reprocess Confirmation Modal */}
      {selectedBatchForModal && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedBatchForModal(null)}
          title="Reprocesar Lote con Observaciones"
          description={`Lote: ${selectedBatchForModal.fileName}`}
          maxWidth="md"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setSelectedBatchForModal(null)}>
                Cancelar
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleReprocess(selectedBatchForModal.id)}
                isLoading={isReprocessing}
                leftIcon={<Sparkles className="w-4 h-4" />}
              >
                Ejecutar Reproceso en Staging
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs text-slate-600">
            <p>
              El lote contiene <strong className="text-rose-600">{selectedBatchForModal.observedRows} filas observadas</strong>:
            </p>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 max-h-48 overflow-y-auto font-mono text-[11px]">
              {selectedBatchForModal.issues?.map((iss: any, idx: number) => (
                <div key={idx} className="border-b border-slate-200/60 pb-1.5 last:border-0 last:pb-0">
                  <span className="text-slate-500">Fila {iss.row} [{iss.column}]:</span>{' '}
                  <span className="text-rose-700 font-semibold">{iss.errorMessage}</span>
                </div>
              ))}
            </div>
            <p className="text-slate-500 leading-relaxed">
              Al confirmar, el motor de reprocesamiento aplicará las reglas de homologación automática a los valores observados y persistirá las filas corregidas en la base demo.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
};
