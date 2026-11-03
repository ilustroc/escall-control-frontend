import React, { useState, useEffect } from 'react';
import { useFilters } from '../../context/FilterContext';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { isApiEnabled, catalogsApi } from '../../services/api';
import { Portfolio } from '../../types';
import { Select } from './Select';
import { Button } from './Button';
import { Filter, RotateCcw } from 'lucide-react';

interface FilterBarProps {
  hideAdvisorFilter?: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = ({ hideAdvisorFilter = false }) => {
  const { filters, setPeriod, setPortfolioId, setAdvisorId, resetFilters, isFiltered } = useFilters();
  const { role } = useAuth();
  const isAsesor = role === 'asesor';

  // Los asesores no tienen cartera fija; no se muestra selector de asesor para ellos.
  const showAdvisor = !hideAdvisorFilter && !isAsesor;

  const [portfoliosList, setPortfoliosList] = useState<Portfolio[]>(() => storage.getPortfolios());
  const allAdvisors = storage.getAdvisors();

  useEffect(() => {
    if (isApiEnabled()) {
      catalogsApi.getCarteras({ type: 'internal', exclude_demo: true })
        .then((data) => {
          if (data && data.length > 0) {
            setPortfoliosList(data);
          }
        })
        .catch(() => {
          // Fallback a storage local
        });
    }
  }, []);

  // Filtramos asesores disponibles segun la cartera seleccionada (para coordinacion/supervision)
  const availableAdvisors = filters.portfolioId === 'todos'
    ? allAdvisors
    : allAdvisors.filter(a => a.portfolioId === filters.portfolioId);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-700">
          <div className="p-1.5 rounded-md bg-blue-50 text-blue-600">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Filtros
            </h4>
            <p className="text-[11px] text-slate-500">
              {showAdvisor ? 'Periodo, cartera y asesor' : 'Periodo y cartera'}
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${showAdvisor ? 'sm:grid-cols-3 lg:max-w-3xl' : 'sm:grid-cols-2 lg:max-w-2xl'} gap-3 flex-1`}>
          {/* Periodo */}
          <div>
            <Select
              id="filter-period"
              value={filters.period}
              onChange={(e) => setPeriod(e.target.value)}
              className="py-1.5 text-xs font-medium"
            >
              <option value="202611">Periodo 202611 (Noviembre 2026)</option>
              <option value="202610">Periodo 202610 (Octubre 2026)</option>
              <option value="todos">Todos los periodos</option>
            </Select>
          </div>

          {/* Cartera */}
          <div>
            <Select
              id="filter-portfolio"
              value={filters.portfolioId}
              onChange={(e) => setPortfolioId(e.target.value)}
              className="py-1.5 text-xs font-medium"
            >
              <option value="todos">Todas las Carteras</option>
              {portfoliosList.map(p => (
                <option key={p.id || p.code} value={p.id || p.code}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Asesor */}
          {showAdvisor && (
            <div>
              <Select
                id="filter-advisor"
                value={filters.advisorId}
                onChange={(e) => setAdvisorId(e.target.value)}
                className="py-1.5 text-xs font-medium"
              >
                <option value="todos">Todos los Asesores</option>
                {availableAdvisors.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.code})
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>

        {/* Boton limpiar */}
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            disabled={!isFiltered}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            className="w-full sm:w-auto text-xs whitespace-nowrap"
          >
            Limpiar Filtros
          </Button>
        </div>
      </div>

      {isFiltered && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-500 font-medium">Filtros aplicados:</span>
          {filters.period !== '202611' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200">
              Periodo: {filters.period === 'todos' ? 'Todos' : filters.period}
            </span>
          )}
          {filters.portfolioId !== 'todos' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200">
              Cartera: {portfoliosList.find(p => (p.id === filters.portfolioId || p.code === filters.portfolioId))?.name || filters.portfolioId}
            </span>
          )}
          {showAdvisor && filters.advisorId !== 'todos' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200">
              Asesor: {allAdvisors.find(a => a.id === filters.advisorId)?.name}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
