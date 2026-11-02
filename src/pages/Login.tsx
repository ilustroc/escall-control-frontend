import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('supervisor@escall.pe');
  const [password, setPassword] = useState('Demo2026*');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Por favor, ingresa tu correo corporativo.');
      return;
    }

    if (!password.trim()) {
      setError('Por favor, ingresa tu contraseña de acceso.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const result = login(email, password);
      setIsLoading(false);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Credenciales no válidas.');
      }
    }, 400);
  };

  const selectDemoRole = (role: UserRole) => {
    const emailMap: Record<UserRole, string> = {
      supervisor: 'supervisor@escall.pe',
      analista: 'analista@escall.pe',
      administrador: 'admin@escall.pe',
      gerencia: 'gerencia@escall.pe',
    };
    setEmail(emailMap[role]);
    setPassword('Demo2026*');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md">
            EC
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-slate-900 text-2xl tracking-tight">ESCALL</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                Control
              </span>
            </div>
            <p className="text-xs text-slate-500">Monitoreo de Cobranzas · Versión 1.0</p>
          </div>
        </div>

        <h2 className="text-center text-xl font-bold tracking-tight text-slate-800">
          Acceso al Sistema Interno
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Uso restringido para personal autorizado de cobranzas
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div>
              <Input
                label="Correo Electrónico Corporativo"
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@escall.pe"
                leftIcon={<Mail className="w-4 h-4" />}
                autoComplete="email"
              />
            </div>

            <div>
              <Input
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete="current-password"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Ingresar a la Plataforma
              </Button>
            </div>
          </form>

          {/* Quick Demo Switcher inside Login */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Cuentas de Demostración IHM
              </span>
              <span className="text-[10px] text-slate-400">Clic para cargar</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => selectDemoRole('supervisor')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
              >
                <div className="font-semibold text-slate-800">Supervisor</div>
                <div className="text-[10px] text-slate-500 truncate">supervisor@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('analista')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors"
              >
                <div className="font-semibold text-slate-800">Analista</div>
                <div className="text-[10px] text-slate-500 truncate">analista@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('gerencia')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 transition-colors"
              >
                <div className="font-semibold text-slate-800">Gerencia</div>
                <div className="text-[10px] text-slate-500 truncate">gerencia@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('administrador')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-colors"
              >
                <div className="font-semibold text-slate-800">Administrador</div>
                <div className="text-[10px] text-slate-500 truncate">admin@escall.pe</div>
              </button>
            </div>
          </div>
        </div>

        {/* Note on environment */}
        <div className="mt-4 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Los datos son ficticios y corresponden a la versión evaluable del curso.</span>
          </p>
        </div>
      </div>
    </div>
  );
};
