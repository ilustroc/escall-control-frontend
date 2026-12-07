import { useCallback, useEffect, useState } from 'react';
import { Icon } from '../../../components/Icon';
import { useAppRouter } from '../../../router/RouterContext';
import type { Session } from '../../auth/demoAuth';
import { ClientResultsTable } from '../components/ClientResultsTable';
import { ClientSearch } from '../components/ClientSearch';
import { DEMO_ADVISOR_PRIMARY_ID } from '../mocks/clients.mock';
import { clientsService } from '../services/clientsService';
import type { ClientSearchItem } from '../types/client.types';

export interface ClientsPageProps {
  session: Session;
}

export function ClientsPage({ session }: ClientsPageProps) {
  const { search, navigate } = useAppRouter();
  const urlQuery = new URLSearchParams(search).get('q')?.trim() ?? '';

  const [executedQuery, setExecutedQuery] = useState(urlQuery);
  const [results, setResults] = useState<ClientSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(Boolean(urlQuery));
  const [searchError, setSearchError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (queryToRun: string, autoOpenSingle: boolean) => {
      const clean = queryToRun.trim();
      if (!clean) {
        setExecutedQuery('');
        setResults([]);
        setHasSearched(false);
        setSearchError(null);
        return;
      }

      setLoading(true);
      setExecutedQuery(clean);
      setHasSearched(true);
      setSearchError(null);

      try {
        const matched = await clientsService.searchClients(clean, {
          role: session.role,
          advisorId: session.advisorId,
        });

        if (autoOpenSingle && matched.length === 1) {
          navigate(`/clientes/${matched[0].id}`);
          return;
        }

        setResults(matched);
      } catch (err) {
        setResults([]);
        setSearchError(
          err instanceof Error
            ? err.message
            : 'No se pudo completar la consulta con el servidor.'
        );
      } finally {
        setLoading(false);
      }
    },
    [session.role, session.advisorId, navigate]
  );

  useEffect(() => {
    if (urlQuery) {
      void runSearch(urlQuery, false);
    } else {
      setExecutedQuery('');
      setResults([]);
      setHasSearched(false);
    }
  }, [urlQuery, runSearch]);

  const handleManualSearch = (nextQuery: string) => {
    navigate(`/clientes?q=${encodeURIComponent(nextQuery)}`, { replace: true });
    void runSearch(nextQuery, true);
  };

  const handleClear = () => {
    setExecutedQuery('');
    setResults([]);
    setHasSearched(false);
    setSearchError(null);
    if (urlQuery) {
      navigate('/clientes', { replace: true });
    }
  };

  const isAdvisorScope = session.role === 'Asesor';

  return (
    <div className="clients-page">
      <section className="clients-search-hero" aria-labelledby="clients-page-title">
        <div className="clients-hero-top">
          <div>
            <h1 id="clients-page-title" className="clients-page-title">
              Clientes
            </h1>
          </div>

          {isAdvisorScope && (
            <span className="status-pill status-pill--info">
              Cartera asignada · {session.advisorId || DEMO_ADVISOR_PRIMARY_ID}
            </span>
          )}
        </div>

        <ClientSearch
          initialQuery={executedQuery}
          loading={loading}
          onSearch={handleManualSearch}
          onClear={handleClear}
          autoFocus={!urlQuery}
        />
      </section>

      {/* Loading state */}
      {loading && (
        <div className="clients-state-card" role="status" aria-live="polite">
          <Icon name="spinner" width={28} height={28} className="spin-icon state-icon-primary" />
          <h2>Buscando…</h2>
        </div>
      )}

      {/* Initial empty state */}
      {!loading && !hasSearched && (
        <section className="clients-state-card clients-state-card--initial">
          <span className="clients-state-icon" aria-hidden="true">
            <Icon name="search" width={24} height={24} />
          </span>
          <h2>Ingresa un DNI o nombre para consultar</h2>
        </section>
      )}

      {/* HTTP / Network error state (never confuse with empty results) */}
      {!loading && searchError && (
        <section className="clients-state-card" role="alert">
          <span className="clients-state-icon clients-state-icon--muted" aria-hidden="true">
            <Icon name="alertTriangle" width={26} height={26} />
          </span>
          <h2>Error al consultar clientes</h2>
          <p>{searchError}</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => void runSearch(executedQuery, false)}
            >
              <span>Reintentar</span>
            </button>
            <button
              type="button"
              className="btn-corporate-outline"
              onClick={handleClear}
            >
              <span>Limpiar</span>
            </button>
          </div>
        </section>
      )}

      {/* No results state */}
      {!loading && !searchError && hasSearched && results.length === 0 && (
        <section className="clients-state-card" role="status" aria-live="polite">
          <span className="clients-state-icon clients-state-icon--muted" aria-hidden="true">
            <Icon name="search" width={26} height={26} />
          </span>
          <h2>No se encontraron clientes</h2>
          <p>
            No existen coincidencias para <strong>&ldquo;{executedQuery}&rdquo;</strong>
            {isAdvisorScope
              ? ' dentro de tu cartera asignada como Asesor.'
              : ' en los registros disponibles.'}
          </p>
          <button
            type="button"
            className="btn-corporate-outline"
            onClick={handleClear}
          >
            <Icon name="reset" width={16} height={16} />
            <span>Limpiar búsqueda</span>
          </button>
        </section>
      )}

      {/* Results table */}
      {!loading && hasSearched && results.length > 0 && (
        <ClientResultsTable
          query={executedQuery}
          results={results}
          onSelectClient={(clientId) => navigate(`/clientes/${clientId}`)}
        />
      )}
    </div>
  );
}
