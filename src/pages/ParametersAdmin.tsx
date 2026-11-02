import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { BusinessParameters } from '../types';
import { isApiEnabled, adminApi } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Settings, Save, CheckCircle2, RotateCcw } from 'lucide-react';

export const ParametersAdmin: React.FC = () => {
  const [params, setParams] = useState<BusinessParameters>(() => storage.getParameters());
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (isApiEnabled()) {
      adminApi.getParameters().then(res => {
        if (res && res.length > 0) {
          const map: Record<string, string> = {};
          res.forEach(p => { map[p.key] = p.value; });
          setParams(prev => ({
            ...prev,
            lowIntensityThreshold: map['rules.low_intensity_threshold'] ? parseFloat(map['rules.low_intensity_threshold']) : prev.lowIntensityThreshold,
            promiseGraceDays: map['pdp.auto_reconcile_tolerance_days'] ? parseInt(map['pdp.auto_reconcile_tolerance_days'], 10) : prev.promiseGraceDays,
          }));
        }
      }).catch(console.warn);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isApiEnabled()) {
      // Guardar parámetros vía API
      adminApi.getParameters().then(list => {
        const tolParam = list.find(p => p.key === 'pdp.auto_reconcile_tolerance_days');
        if (tolParam) {
          adminApi.updateParameter(tolParam.id, params.promiseGraceDays.toString()).catch(console.warn);
        }
      }).catch(console.warn);
    }
    storage.saveParameters(params);
    setFeedback('Parámetros de negocio actualizados correctamente.');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleResetDefaults = () => {
    const defaults: BusinessParameters = {
      lowIntensityThreshold: 2.0,
      promiseGraceDays: 2,
      coverageTargetPercent: 85.0,
      contactabilityTargetPercent: 35.0,
      lastCutoffDate: '2026-11-02 01:00:00',
      dataCutoffLabel: 'Corte operativo validado al 02/11/2026 01:00 (Staging ESCALL)',
    };
    setParams(defaults);
    storage.saveParameters(defaults);
    setFeedback('ParÃ¡metros restablecidos a valores por defecto.');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              ParÃ¡metros
            </h1>
            <Badge variant="default">Administrador</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Umbrales de alerta, metas operativas y configuraciÃ³n de corte
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleResetDefaults}
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Restablecer valores
        </Button>
      </div>

      {feedback && (
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Form Card */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Umbrales de GestiÃ³n y Reglas de Negocio</CardTitle>
          <CardDescription>
            Valores de referencia para los cÃ¡lculos de semaforizaciÃ³n y disparo de alertas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Meta de Cobertura de Cartera (%)"
                  type="number"
                  step="0.1"
                  required
                  value={params.coverageTargetPercent}
                  onChange={(e) => setParams({ ...params, coverageTargetPercent: parseFloat(e.target.value) || 0 })}
                  helperText="Meta mÃ­nima de clientes gestionados (ej. 85%)"
                />
              </div>

              <div>
                <Input
                  label="Meta de Contactabilidad (%)"
                  type="number"
                  step="0.1"
                  required
                  value={params.contactabilityTargetPercent}
                  onChange={(e) => setParams({ ...params, contactabilityTargetPercent: parseFloat(e.target.value) || 0 })}
                  helperText="Tasa esperada de CD + CI sobre el total (ej. 35%)"
                />
              </div>

              <div>
                <Input
                  label="Umbral MÃ­nimo de Intensidad (Gestiones/Cliente)"
                  type="number"
                  step="0.1"
                  required
                  value={params.lowIntensityThreshold}
                  onChange={(e) => setParams({ ...params, lowIntensityThreshold: parseFloat(e.target.value) || 0 })}
                  helperText="Menor a este valor dispara alerta de baja intensidad (ej. 2.0)"
                />
              </div>

              <div>
                <Input
                  label="DÃ­as de Gracia para Vencimiento de PDP"
                  type="number"
                  step="1"
                  required
                  value={params.promiseGraceDays}
                  onChange={(e) => setParams({ ...params, promiseGraceDays: parseInt(e.target.value, 10) || 0 })}
                  helperText="DÃ­as posteriores al compromiso antes de marcar vencida (ej. 2)"
                />
              </div>
            </div>

            <div>
              <Input
                label="Etiqueta Visible del Corte de Datos"
                type="text"
                required
                value={params.dataCutoffLabel}
                onChange={(e) => setParams({ ...params, dataCutoffLabel: e.target.value })}
                helperText="Texto mostrado en la cabecera del sistema para garantizar honestidad de fuente"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                type="submit"
                leftIcon={<Save className="w-4 h-4" />}
              >
                Guardar ConfiguraciÃ³n
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
