import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const AccessDenied: React.FC = () => {
  const navigate = useNavigate();
  const { role } = useAuth();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-lg mx-auto my-12">
      <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 tracking-tight">Acceso Restringido</h2>
      <p className="text-xs text-slate-500 mt-2 mb-4 leading-relaxed">
        Tu perfil actual (<span className="font-semibold text-slate-700 capitalize">{role}</span>) no cuenta con permisos suficientes para acceder a este módulo según la matriz de autorización de ESCALL Control.
      </p>
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-[11px] text-slate-600 mb-6 text-left w-full">
        <p className="font-semibold text-slate-700 mb-1">Permisos por rol:</p>
        <ul className="list-disc pl-4 space-y-0.5">
          <li><strong>Administrador:</strong> Control total, usuarios, parámetros e informes ejecutivos.</li>
          <li><strong>Analista:</strong> Asistente de importación, homologación e incidencias.</li>
          <li><strong>Supervisor:</strong> Monitoreo operativo, rendimientos, PDP y alertas.</li>
          <li><strong>Asesor:</strong> Gestión de clientes asignados, promesas y alertas personales.</li>
        </ul>
      </div>
      <div className="flex gap-3">
        <Button variant="primary" size="sm" onClick={() => navigate('/dashboard')} leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Volver al Dashboard
        </Button>
      </div>
    </div>
  );
};
