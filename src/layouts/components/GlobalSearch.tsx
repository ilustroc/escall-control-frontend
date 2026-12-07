import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import type { Session } from '../../features/auth/demoAuth';
import { clientsService } from '../../features/clients/services/clientsService';
import { useAppRouter } from '../../router/RouterContext';

export interface GlobalSearchProps {
  session: Session;
  mobileExpanded?: boolean;
  onCloseMobile?: () => void;
}

export function GlobalSearch({
  session,
  mobileExpanded = false,
  onCloseMobile,
}: GlobalSearchProps) {
  const { navigate } = useAppRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (mobileExpanded) {
      inputRef.current?.focus();
    }
  }, [mobileExpanded]);

  useEffect(() => {
    if (!validationError) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setValidationError(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [validationError]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const clean = query.trim();
    if (!clean) {
      setValidationError('Ingresa un DNI o nombre del cliente para iniciar la búsqueda.');
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    setLoading(true);

    try {
      const results = await clientsService.searchClients(clean, {
        role: session.role,
        advisorId: session.advisorId,
      });

      if (results.length === 1) {
        navigate(`/clientes/${results[0].id}`);
      } else {
        navigate(`/clientes?q=${encodeURIComponent(clean)}`);
      }

      if (mobileExpanded && onCloseMobile) {
        onCloseMobile();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setValidationError(null);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={wrapperRef}
      className={`global-search ${mobileExpanded ? 'global-search--mobile-open' : ''}`}
      role="search"
      aria-label="Buscador global de clientes"
    >
      <form className="global-search-form" onSubmit={handleSubmit} noValidate>
        <div
          className={`global-search-field ${validationError ? 'global-search-field--invalid' : ''}`}
        >
          <span className="global-search-icon" aria-hidden="true">
            <Icon name="search" width={18} height={18} />
          </span>

          <label htmlFor="global-search-input" className="sr-only">
            Buscar DNI o nombre del cliente
          </label>

          <input
            ref={inputRef}
            id="global-search-input"
            type="search"
            className="global-search-input"
            placeholder="Buscar DNI o nombre del cliente..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (validationError) setValidationError(null);
            }}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'global-search-error' : undefined}
            autoComplete="off"
          />

          {query ? (
            <button
              type="button"
              className="global-search-clear"
              aria-label="Limpiar búsqueda"
              onClick={handleClear}
            >
              <Icon name="close" width={16} height={16} />
            </button>
          ) : (
            <kbd className="global-search-shortcut" aria-hidden="true">
              Ctrl K
            </kbd>
          )}
        </div>

        <button
          type="submit"
          className="global-search-submit"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? (
            <>
              <Icon name="spinner" width={16} height={16} className="spin-icon" />
              <span>Buscando…</span>
            </>
          ) : (
            <span>Buscar</span>
          )}
        </button>

        {mobileExpanded && onCloseMobile && (
          <button
            type="button"
            className="icon-button global-search-mobile-close"
            aria-label="Cerrar buscador móvil"
            onClick={onCloseMobile}
          >
            <Icon name="close" width={18} height={18} />
          </button>
        )}
      </form>

      {validationError && (
        <div
          id="global-search-error"
          className="search-result-popover search-result-popover--error"
          role="alert"
        >
          <div className="search-popover-header">
            <div className="search-popover-title search-popover-title--error">
              <Icon name="alertCircle" width={16} height={16} />
              <strong>{validationError}</strong>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar mensaje de validación"
              onClick={() => setValidationError(null)}
            >
              <Icon name="close" width={15} height={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
