import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { UserRole } from '../../types';
import {
  Menu,
  RotateCcw,
  LogOut,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface HeaderProps {
  onMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { currentUser, role, switchRole, logout } = useAuth();
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const parameters = storage.getParameters();

  const roleLabels: Record<UserRole, { label: string; color: string }> = {
    administrador: { label: 'Administrador', color: 'bg-purple-100 text-purple-800 border-purple-200' },
    analista: { label: 'Analista de Cobranzas', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    supervisor: { label: 'Supervisor Operativo', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    gerencia: { label: 'Gerencia (Consulta)', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  };

  const handleReset = () => {
    storage.resetToDefaultSeed();
    setIsResetModalOpen(false);
    setResetSuccess(true);
    setTimeout(() => {
      setResetSuccess(false);
      window.location.reload();
    }, 1000);
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
        {/* Left: Mobile hamburger & System Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Abrir navegación"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Honest status tag */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-medium text-slate-700">{parameters.dataCutoffLabel}</span>
          </div>
        </div>

        {/* Right: Quick Role Switcher for Academic Demo & User Profile */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Demo Role Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <span className="hidden xl:inline-block text-[11px] font-bold uppercase text-slate-500 px-2">
              Rol Demo:
            </span>
            {(['supervisor', 'analista', 'gerencia', 'administrador'] as UserRole[]).map(r => (
              <button
                key={r}
                onClick={() => switchRole(r)}
                title={`Cambiar a perfil ${roleLabels[r].label}`}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                  role === r
                    ? 'bg-white text-blue-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {r.charAt(0).toUpperCase() + r.slice(1, 4)}
              </button>
            ))}
          </div>

          {/* Reset database button */}
          <button
            onClick={() => setIsResetModalOpen(true)}
            title="Restablecer datos ficticios iniciales"
            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
            aria-label="Restablecer datos demo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* User & role info */}
          <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900 truncate max-w-[140px]">
                {currentUser?.name || 'Usuario Demo'}
              </p>
              <span className={`inline-block text-[10px] font-semibold px-2 py-0.2 rounded-full border ${roleLabels[role].color}`}>
                {roleLabels[role].label}
              </span>
            </div>

            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Restablecer Datos Demostrativos"
        description="Esta acción regenera la base de datos ficticia completa en el almacenamiento local."
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsResetModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" size="sm" onClick={handleReset}>
              Sí, restablecer datos
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs text-slate-600">
          <p>Se restablecerán a su estado inicial:</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-700 font-medium">
            <li>240 clientes asignados con sus cuentas en soles</li>
            <li>10 asesores en 3 carteras operativas</li>
            <li>Gestiones registradas con tipificaciones CD / CI / NC</li>
            <li>Promesas de pago vigentes, vencidas y cumplidas</li>
            <li>Bitácoras de carga e incidencias demostrativas</li>
          </ul>
          <p className="text-slate-500 italic mt-2">
            Útil para volver al estado inicial antes de una sustentación ante el docente o evaluador.
          </p>
        </div>
      </Modal>

      {/* Success notification banner */}
      {resetSuccess && (
        <div className="fixed bottom-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-bottom">
          <CheckCircle className="w-4 h-4" />
          <span>¡Datos restablecidos correctamente! Recargando...</span>
        </div>
      )}
    </>
  );
};
