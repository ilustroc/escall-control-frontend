import { AccessibilityPanel } from '../../components/AccessibilityPanel';
import { BrandLogo } from '../../components/BrandLogo';
import { Icon } from '../../components/Icon';
import { GlassBackdrop } from './components/GlassBackdrop';
import { LoginForm } from './components/LoginForm';
import { MiniDashboard } from './components/MiniDashboard';
import type { Session } from './demoAuth';

export interface LoginProps {
  onLogin: (session: Session) => void;
}

export function Login({ onLogin }: LoginProps) {
  return (
    <main className="login-page">
      <a href="#login-form-card" className="skip-link">
        Saltar al formulario de inicio de sesión
      </a>

      <GlassBackdrop />

      <div className="login-layout">
        {/* Left column (55%): Corporate presentation & illustrative mini dashboard */}
        <section
          className="presentation-column"
          aria-label="Presentación del sistema ESCALL Control"
        >
          <header className="presentation-header">
            <BrandLogo />
          </header>

          <div className="presentation-body">
            

            <h1 className="presentation-title">
              Control y seguimiento{' '}
              <span className="presentation-title-accent">
                inteligente de cobranzas.
              </span>
            </h1>

            <p className="presentation-description">
              ESCALL Control integra indicadores, clientes, pagos y promesas de forma
              centralizada, facilitando la toma de decisiones y la supervisión operativa
              diaria.
            </p>

            <MiniDashboard />
          </div>

          <footer className="presentation-footer">
            <span className="presentation-pill">
              <Icon name="chart" width={14} height={14} />
              <span>Monitoreo operativo</span>
            </span>
            <span className="presentation-pill">
              <Icon name="file" width={14} height={14} />
              <span>Control documental</span>
            </span>
            <span className="presentation-pill">
              <Icon name="shield" width={14} height={14} />
              <span>Acceso seguro</span>
            </span>
          </footer>
        </section>

        {/* Right column (45%): Accessibility bar & Glassmorphism login card */}
        <section
          className="auth-column"
          aria-label="Acceso a ESCALL Control"
        >
          <header className="auth-topbar">
            <div className="auth-mobile-brand">
              <BrandLogo compact />
            </div>
            <AccessibilityPanel />
          </header>

         

          <div className="auth-card-stage">
            <LoginForm onLogin={onLogin} />
          </div>

          
        </section>
      </div>
    </main>
  );
}
