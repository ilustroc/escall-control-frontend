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
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const [email, setEmail] = useState('supervisor@escall.pe');
  const [password, setPassword] = useState('Demo2026*');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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

    setTimeout(async () => {
      const result = await login(email, password);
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
      asesor: 'asesor@escall.pe',
    };
    setEmail(emailMap[role]);
    setPassword('Demo2026*');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo */}
        <div className="flex flex-col items-center justify-center mb-6">
          <img
            src="/escall-logo.png"
            alt="ESCALL Perú"
            className="h-12 w-auto object-contain mb-3"
          />
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#0035C8] text-xs font-semibold">
            <span>Sistema Interno de Cobranzas</span>
          </div>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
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
                label="Correo corporativo"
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
                Iniciar sesión
              </Button>
            </div>
          </form>

          {/* Quick Access by Role */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0035C8]" />
                Accesos por perfil
              </span>
              <span className="text-[10px] text-slate-400">Clic para cargar</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => selectDemoRole('supervisor')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-[#0035C8] hover:bg-blue-50/40 transition-colors"
              >
                <div className="font-semibold text-slate-800">Supervisor</div>
                <div className="text-[10px] text-slate-500 truncate">supervisor@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('analista')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-[#0035C8] hover:bg-blue-50/40 transition-colors"
              >
                <div className="font-semibold text-slate-800">Analista</div>
                <div className="text-[10px] text-slate-500 truncate">analista@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('asesor')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-[#0035C8] hover:bg-blue-50/40 transition-colors"
              >
                <div className="font-semibold text-slate-800">Asesor</div>
                <div className="text-[10px] text-slate-500 truncate">asesor@escall.pe</div>
              </button>

              <button
                type="button"
                onClick={() => selectDemoRole('administrador')}
                className="p-2 text-left rounded-lg border border-slate-200 hover:border-[#0035C8] hover:bg-blue-50/40 transition-colors"
              >
                <div className="font-semibold text-slate-800">Administrador</div>
                <div className="text-[10px] text-slate-500 truncate">admin@escall.pe</div>
              </button>
            </div>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-4 text-center">
          <p className="text-[11px] text-slate-400">
            ESCALL Perú · Acceso restringido a personal autorizado
          </p>
        </div>
      </div>
    </div>
  );
};
