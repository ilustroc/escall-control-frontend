import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../../components/Icon';

export interface ClientSearchProps {
  initialQuery: string;
  loading: boolean;
  onSearch: (query: string) => void;
  onClear: () => void;
  autoFocus?: boolean;
}

export function ClientSearch({
  initialQuery,
  loading,
  onSearch,
  onClear,
  autoFocus = false,
}: ClientSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setError(null);
  }, [initialQuery]);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const clean = query.trim();
    if (!clean) {
      setError('Ingresa un DNI exacto, nombre o apellido del cliente para consultar.');
      inputRef.current?.focus();
      return;
    }

    setError(null);
    onSearch(clean);
  };

  const handleClear = () => {
    setQuery('');
    setError(null);
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div className="client-search-box">
      <form
        className="client-search-form"
        onSubmit={handleSubmit}
        noValidate
        role="search"
        aria-label="Consulta de clientes por DNI o nombre"
      >
        <div
          className={`client-search-input-wrap ${error ? 'is-invalid' : ''}`}
        >
          <span className="client-search-icon" aria-hidden="true">
            <Icon name="search" width={20} height={20} />
          </span>

          <label htmlFor="clients-page-search-input" className="sr-only">
            Buscar DNI o nombre del cliente
          </label>

          <input
            ref={inputRef}
            id="clients-page-search-input"
            type="search"
            className="client-search-input"
            placeholder="Buscar DNI o nombre del cliente..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'client-search-error' : 'client-search-help'}
            autoComplete="off"
          />

          {query && (
            <button
              type="button"
              className="global-search-clear"
              aria-label="Limpiar búsqueda"
              onClick={handleClear}
            >
              <Icon name="close" width={16} height={16} />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="client-search-submit"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? (
            <>
              <Icon name="spinner" width={17} height={17} className="spin-icon" />
              <span>Buscando…</span>
            </>
          ) : (
            <>
              <Icon name="search" width={17} height={17} />
              <span>Buscar</span>
            </>
          )}
        </button>
      </form>

      {error ? (
        <p id="client-search-error" className="client-search-error" role="alert">
          <Icon name="alertCircle" width={15} height={15} />
          <span>{error}</span>
        </p>
      ) : (
        <p id="client-search-help" className="client-search-help">
          Búsqueda exacta por <strong>DNI</strong> o coincidencia parcial por{' '}
          <strong>nombres y apellidos</strong> (sin distinguir mayúsculas ni tildes).
          <span className="client-search-future">
            {' '}
            · Búsqueda por código de operación prevista para una etapa posterior.
          </span>
        </p>
      )}
    </div>
  );
}
