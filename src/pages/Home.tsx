import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  FileCheck,
  Users,
  ArrowRight,
  Database,
  Lock,
  Headphones,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { EscallLogo } from '../components/ui/EscallLogo';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-between font-sans">
      {/* Top Navbar */}
      <nav className="h-16 bg-[#0022AC] px-6 lg:px-12 flex items-center justify-between border-b border-[#001A8A]">
        <div className="flex items-center gap-3">
          <EscallLogo variant="white" className="h-7" />
        </div>

        <div>
          {isAuthenticated ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/dashboard')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Dashboard
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/login')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Iniciar sesión
            </Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 lg:py-16 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0035C8] text-xs font-semibold mb-6">
          <Database className="w-3.5 h-3.5" />
          <span>Sistema Interno de Gestión y Control</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight max-w-3xl leading-tight">
          Control operativo de cobranzas <span className="text-[#0035C8]">ESCALL Perú</span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Monitoreo de contactabilidad, cartera de clientes, cumplimiento de compromisos de pago y productividad del equipo en un entorno unificado.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            {isAuthenticated ? 'Abrir Dashboard' : 'Iniciar sesión'}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/monitor')}
          >
            Monitor operativo
          </Button>
        </div>

        {/* Informative Grid AS-IS vs TO-BE */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 w-full text-left">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold mb-3 border border-rose-200">
              Operación Previa
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Proceso Manual Disperso</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Descargas diarias dispersas, consolidación manual de hojas de cálculo, demoras en detectar clientes sin gestión y riesgo de inconsistencias.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Múltiples versiones del informe diario.</li>
              <li>Dificultad para auditar promesas por vencer.</li>
              <li>Falta de trazabilidad inmediata entre gestor y deudor.</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-blue-200 shadow-xs">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-3 border border-emerald-200">
              ESCALL Control
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Centralización y Trazabilidad</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Validación continua de datos, cálculo automático de indicadores (cobertura, intensidad, CD/CI/NC), ficha integral del deudor y alertas operativas.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Métricas calculadas bajo reglas de negocio oficiales.</li>
              <li>Detección inmediata de cartera desatendida.</li>
              <li>Aislamiento de cartera y permisos por rol.</li>
            </ul>
          </div>
        </div>

        {/* 4 Roles feature strip */}
        <div className="mt-12 w-full">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 text-center">
            Perfiles Operativos del Sistema
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <ShieldCheck className="w-5 h-5 text-[#0022AC] mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Administrador</h5>
              <p className="text-xs text-slate-500 mt-1">Gestión de usuarios, roles, parámetros operativos e indicadores ejecutivos.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <FileCheck className="w-5 h-5 text-[#0035C8] mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Analista</h5>
              <p className="text-xs text-slate-500 mt-1">Carga y validación de asignaciones, gestiones, pagos y bitácora de incidencias.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <Users className="w-5 h-5 text-emerald-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Supervisor</h5>
              <p className="text-xs text-slate-500 mt-1">Monitoreo de contactabilidad, cartera desatendida, promesas y productividad.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <Headphones className="w-5 h-5 text-amber-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Asesor</h5>
              <p className="text-xs text-slate-500 mt-1">Gestión directa de clientes asignados, compromisos de pago y alertas individuales.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Sistema interno para uso exclusivo de ESCALL Perú</span>
          </div>
          <span className="text-[11px] text-slate-400">
            © 2026 ESCALL Perú · Todos los derechos reservados.
          </span>
        </div>
      </footer>
    </div>
  );
};
