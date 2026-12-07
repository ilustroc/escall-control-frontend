import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../../components/Icon';
import { authenticateUser } from '../demoAuth';
import type { Session } from '../demoAuth';

const REMEMBER_EMAIL_KEY = 'escall-remembered-email';

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export interface LoginFormProps {
  onLogin: (session: Session) => void;
}

function readRememberedEmail(): string {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const initialSavedEmail = readRememberedEmail();

  const [email, setEmail] = useState(initialSavedEmail);
  const [password, setPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(Boolean(initialSavedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [showRecoveryNotice, setShowRecoveryNotice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const recoveryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (!rememberEmail) {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      } else if (email.trim()) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
      }
    } catch {
      // Ignore storage access errors
    }
  }, [rememberEmail, email]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const nextErrors: FormErrors = {};
    const trimmedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Ingresa un correo electrónico corporativo válido.';
    }
    if (!password) {
      nextErrors.password = 'Ingresa tu contraseña para continuar.';
    }

    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      (nextErrors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    try {
      if (rememberEmail) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage access errors
    }

    setLoading(true);
    try {
      const result = await authenticateUser(trimmedEmail, password);
      if (result.session) {
        onLogin(result.session);
      } else {
        setErrors({
          general:
            result.error ||
            'Las credenciales ingresadas no coinciden. Verifica tu correo electrónico y contraseña.',
        });
        requestAnimationFrame(() => errorRef.current?.focus());
      }
    } finally {
      setLoading(false);
    }
  }

  function handleToggleRecovery() {
    setShowRecoveryNotice((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => recoveryRef.current?.focus());
      }
      return next;
    });
  }

  return (
    <div id="login-form-card" className="glass-login-card">
      <div className="login-card-header">
        <span className="login-portal-chip">
          <Icon name="shield" width={14} height={14} />
          <span>ACCESO CORPORATIVO</span>
        </span>
        <h2>Bienvenido a ESCALL Control</h2>
        <p className="login-card-subtitle">
          Inicia sesión para continuar con tu gestión operativa.
        </p>
      </div>

      <form
        className="login-form"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Formulario de inicio de sesión"
        aria-busy={loading}
      >
        <div className="form-field">
          <label htmlFor="email">Correo electrónico</label>
          <div className={`input-control ${errors.email ? 'input-control--invalid' : ''}`}>
            <span className="input-icon" aria-hidden="true">
              <Icon name="mail" width={18} height={18} />
            </span>
            <input
              ref={emailRef}
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="nombre@escallperu.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  email: undefined,
                  general: undefined,
                }));
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              required
            />
          </div>
          {errors.email && (
            <p className="field-error" id="email-error" role="alert">
              <Icon name="alertCircle" width={15} height={15} />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="password">Contraseña</label>
          <div
            className={`input-control ${errors.password ? 'input-control--invalid' : ''}`}
          >
            <span className="input-icon" aria-hidden="true">
              <Icon name="lock" width={18} height={18} />
            </span>
            <input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: undefined,
                  general: undefined,
                }));
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              <Icon name={showPassword ? 'eyeoff' : 'eye'} width={18} height={18} />
            </button>
          </div>
          {errors.password && (
            <p className="field-error" id="password-error" role="alert">
              <Icon name="alertCircle" width={15} height={15} />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        <div className="login-options-row">
          <label className="remember-checkbox">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(event) => setRememberEmail(event.target.checked)}
            />
            <span>Recordarme</span>
          </label>

          <button
            type="button"
            className="forgot-link-btn"
            aria-expanded={showRecoveryNotice}
            aria-controls="recovery-notice"
            onClick={handleToggleRecovery}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {showRecoveryNotice && (
          <div
            ref={recoveryRef}
            id="recovery-notice"
            className="recovery-notice"
            role="status"
            tabIndex={-1}
          >
            <Icon name="info" width={17} height={17} />
            <div className="recovery-notice-body">
              <strong>Recuperación de acceso</strong>
              <p>
                Para restablecer tu contraseña, solicita asistencia al administrador de
                sistemas de ESCALL Perú.
              </p>
            </div>
            <button
              type="button"
              className="icon-button recovery-close-btn"
              aria-label="Cerrar aviso de recuperación"
              onClick={() => setShowRecoveryNotice(false)}
            >
              <Icon name="close" width={15} height={15} />
            </button>
          </div>
        )}

        {errors.general && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="form-alert-error"
          >
            <Icon name="alertCircle" width={18} height={18} />
            <span>{errors.general}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <Icon name="spinner" width={19} height={19} className="spin-icon" />
              <span>Verificando credenciales…</span>
            </>
          ) : (
            <>
              <span>Iniciar sesión</span>
              <Icon name="arrow" width={18} height={18} className="btn-arrow-icon" />
            </>
          )}
        </button>

        <span role="status" aria-live="polite" className="sr-only">
          {loading ? 'Verificando credenciales de acceso' : ''}
        </span>
      </form>

    </div>
  );
}
