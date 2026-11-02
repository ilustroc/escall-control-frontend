import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  TrendingUp,
  FileCheck,
  Users,
  ArrowRight,
  Database,
  Lock,
  Headphones,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F3F6FA] flex flex-col justify-between font-sans">
      {/* Top Navbar */}
      <nav className="h-16 bg-[#102A43] px-6 lg:px-12 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold shadow-sm">
            EC
          </div>
          <div>
            <span className="font-bold text-white text-lg tracking-tight">ESCALL Control</span>
            <span className="text-xs text-blue-300 ml-2 font-medium">Cobranzas Perú</span>
          </div>
        </div>

        <div>
          {isAuthenticated ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/dashboard')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Ir al Dashboard
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/login')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Ingresar al Sistema
            </Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 lg:py-16 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-6">
          <Database className="w-3.5 h-3.5" />
          <span>Sistema Web CRM para el Monitoreo y Control Operativo</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight max-w-3xl leading-tight">
          Supervisión y control integral de gestiones de cobranza para <span className="text-blue-600">ESCALL Perú</span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Plataforma diseñada para sustituir la consolidación manual de hojas de cálculo, agilizar la trazabilidad de llamadas de cobranza, alertar promesas vencidas y controlar el rendimiento de asesores.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            {isAuthenticated ? 'Abrir Panel de Control' : 'Iniciar Sesión Demostrativa'}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate('/monitor')}
          >
            Ver Monitor en Vivo
          </Button>
        </div>

        {/* Informative Grid AS-IS vs TO-BE */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 w-full text-left">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold mb-3 border border-rose-200">
              Situación Previa (AS-IS)
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Proceso Manual Disperso</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Descargas diarias desde Gesthor a Excel, cruces manuales con asignaciones y pagos, demoras en detectar clientes sin gestión y riesgo constante de inconsistencias por manipulación de fórmulas.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Múltiples versiones del mismo informe diario.</li>
              <li>Dificultad para auditar promesas de pago vencidas a tiempo.</li>
              <li>Dependencia del criterio manual del analista.</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-blue-200 shadow-xs">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-3 border border-emerald-200">
              Solución ESCALL Control (TO-BE)
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Centralización y Trazabilidad</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Asistente de importación con validación fila por fila, cálculo transparente de KPIs (cobertura, intensidad, CD/CI/NC), ficha única del deudor y alertas operativas inmediatas.
            </p>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>Indicadores derivados de los mismos datos consolidados.</li>
              <li>Flujos de supervisión para detectar clientes sin gestión.</li>
              <li>Separación estricta de 4 roles con permisos diferenciados.</li>
            </ul>
          </div>
        </div>

        {/* 4 Roles feature strip */}
        <div className="mt-12 w-full">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 text-center">
            Matriz de Perfiles Implementada en la Demostración
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <ShieldCheck className="w-5 h-5 text-purple-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Administrador</h5>
              <p className="text-xs text-slate-500 mt-1">Gestión de usuarios, roles, estados y configuración de umbrales operativos.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <FileCheck className="w-5 h-5 text-blue-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Analista</h5>
              <p className="text-xs text-slate-500 mt-1">Cargas de asignaciones, gestiones y pagos; detección de observaciones y reprocesos.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <Users className="w-5 h-5 text-emerald-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Supervisor</h5>
              <p className="text-xs text-slate-500 mt-1">Monitoreo de contactabilidad, clientes sin gestión, control de promesas y rendimiento.</p>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200">
              <Headphones className="w-5 h-5 text-amber-600 mb-2" />
              <h5 className="text-sm font-bold text-slate-800">Asesor</h5>
              <p className="text-xs text-slate-500 mt-1">Gestión directa de cartera asignada, seguimiento de deudores, compromisos de pago y alertas individuales.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Herramienta interna corporativa · No existen registros públicos</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Curso de Interacción Hombre-Máquina (IHM) · UTP 2026
          </span>
        </div>
      </footer>
    </div>
  );
};
