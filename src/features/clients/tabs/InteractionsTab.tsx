import { useMemo, useState } from 'react';
import { Icon } from '../../../components/Icon';
import { displayOrEmpty, normalizeSearchText } from '../services/clientsService';
import type { Interaction } from '../types/client.types';

export interface InteractionsTabProps {
  interactions: Interaction[];
  onNewInteraction?: () => void;
}

export function InteractionsTab({ interactions, onNewInteraction }: InteractionsTabProps) {
  const [classificationFilter, setClassificationFilter] = useState('ALL');
  const [textFilter, setTextFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const classifications = useMemo(() => {
    const unique = new Set<string>();
    interactions.forEach((item) => {
      if (item.classification) unique.add(item.classification);
    });
    return Array.from(unique);
  }, [interactions]);

  const filteredInteractions = useMemo(() => {
    const normalizedFilter = normalizeSearchText(textFilter);

    const list = interactions.filter((item) => {
      if (
        classificationFilter !== 'ALL' &&
        item.classification !== classificationFilter
      ) {
        return false;
      }

      if (normalizedFilter) {
        const haystack = normalizeSearchText(
          `${item.classification ?? ''} ${item.result ?? ''} ${item.observation ?? ''} ${item.advisorName ?? ''} ${item.phone ?? ''}`
        );
        return haystack.includes(normalizedFilter);
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const keyA = `${a.date ?? ''} ${a.time ?? ''}`;
      const keyB = `${b.date ?? ''} ${b.time ?? ''}`;
      return sortOrder === 'desc'
        ? keyB.localeCompare(keyA)
        : keyA.localeCompare(keyB);
    });
  }, [interactions, classificationFilter, textFilter, sortOrder]);

  if (interactions.length === 0) {
    return (
      <div className="tab-empty-state">
        <Icon name="clipboardList" width={26} height={26} />
        <h3>Sin historial de gestiones</h3>
        <p>Todavía no se registran gestiones para este cliente.</p>
        {onNewInteraction && (
          <button type="button" className="btn-primary" onClick={onNewInteraction}>
            <Icon name="plus" width={16} height={16} />
            <span>Nueva gestión</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="tab-stack">
      <div className="tab-intro-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2>Historial cronológico de gestiones ({filteredInteractions.length})</h2>
          <p>Registros provenientes del historial CRM y gestiones operativas registradas.</p>
        </div>
        {onNewInteraction && (
          <button type="button" className="btn-primary" onClick={onNewInteraction}>
            <Icon name="plus" width={16} height={16} />
            <span>Nueva gestión</span>
          </button>
        )}
      </div>

      <div className="tab-filter-bar" role="region" aria-label="Filtros de gestiones">
        <div className="filter-field">
          <label htmlFor="interactions-class-filter">Tipificación</label>
          <select
            id="interactions-class-filter"
            value={classificationFilter}
            onChange={(event) => setClassificationFilter(event.target.value)}
          >
            <option value="ALL">Todas las tipificaciones</option>
            {classifications.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field filter-field--grow">
          <label htmlFor="interactions-text-filter">Filtrar por resultado u observación</label>
          <input
            id="interactions-text-filter"
            type="search"
            placeholder="Escribe una palabra clave..."
            value={textFilter}
            onChange={(event) => setTextFilter(event.target.value)}
          />
        </div>

        <div className="filter-field filter-field--action">
          <span className="filter-label-spacer" aria-hidden="true">
            Orden
          </span>
          <button
            type="button"
            className="btn-sort-toggle"
            onClick={() =>
              setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
            }
          >
            <Icon name="arrowUpDown" width={15} height={15} />
            <span>
              {sortOrder === 'desc' ? 'Más recientes primero' : 'Más antiguas primero'}
            </span>
          </button>
        </div>
      </div>

      {filteredInteractions.length === 0 ? (
        <div className="tab-empty-state">
          <Icon name="filter" width={24} height={24} />
          <h3>Sin coincidencias con los filtros aplicados</h3>
          <p>Ajusta o limpia los filtros para visualizar las gestiones disponibles.</p>
        </div>
      ) : (
        <div className="responsive-table-wrap">
          <table className="saas-table">
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Hora</th>
                <th scope="col">Asesor</th>
                <th scope="col">Teléfono</th>
                <th scope="col">Tipificación</th>
                <th scope="col">Resultado</th>
                <th scope="col">Observación</th>
              </tr>
            </thead>
            <tbody>
              {filteredInteractions.map((item) => (
                <tr key={item.id}>
                  <td data-label="Fecha" className="td-nowrap">
                    {displayOrEmpty(item.date)}
                  </td>
                  <td data-label="Hora" className="td-nowrap">
                    {displayOrEmpty(item.time)}
                  </td>
                  <td data-label="Asesor">{displayOrEmpty(item.advisorName)}</td>
                  <td data-label="Teléfono">
                    <span className="mono-code">{displayOrEmpty(item.phone)}</span>
                  </td>
                  <td data-label="Tipificación">
                    <span className="soft-pill-tag">
                      {displayOrEmpty(item.classification)}
                    </span>
                  </td>
                  <td data-label="Resultado">
                    <strong>{displayOrEmpty(item.result)}</strong>
                  </td>
                  <td data-label="Observación" className="td-observation">
                    {displayOrEmpty(item.observation)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
