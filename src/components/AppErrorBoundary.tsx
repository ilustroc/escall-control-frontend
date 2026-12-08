import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado al renderizar este módulo.',
    };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('AppErrorBoundary caught error:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="module-page" role="alert">
          <div className="module-card dashboard-error-card">
            <div className="inline-feedback inline-feedback--error">
              <div className="dashboard-error-body">
                <strong>No se pudo mostrar esta vista</strong>
                <p>{this.state.message}</p>
              </div>
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Reintentar
              </button>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
