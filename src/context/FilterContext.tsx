import React, { createContext, useContext, useState, useMemo } from 'react';
import { GlobalFilterState } from '../types';
import { useAuth } from './AuthContext';

interface FilterContextType {
  filters: GlobalFilterState;
  setPeriod: (period: string) => void;
  setPortfolioId: (portfolioId: string) => void;
  setAdvisorId: (advisorId: string) => void;
  setDateRange: (range: { startDate: string; endDate: string }) => void;
  resetFilters: () => void;
  isFiltered: boolean;
}

const DEFAULT_FILTERS: GlobalFilterState = {
  period: '202611',
  portfolioId: 'todos',
  advisorId: 'todos',
  dateRange: {
    startDate: '',
    endDate: '',
  },
};

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, role } = useAuth();
  const isAsesor = role === 'asesor';
  const asesorAdvisorId = isAsesor ? (currentUser?.advisorId || 'adv-01') : null;

  const [rawFilters, setRawFilters] = useState<GlobalFilterState>(DEFAULT_FILTERS);

  // Filtros efectivos calculados directamente sin cascading renders
  const filters = useMemo<GlobalFilterState>(() => {
    if (isAsesor && asesorAdvisorId) {
      return {
        ...rawFilters,
        advisorId: asesorAdvisorId,
      };
    }
    return rawFilters;
  }, [rawFilters, isAsesor, asesorAdvisorId]);

  const setPeriod = (period: string) => {
    setRawFilters(prev => ({ ...prev, period }));
  };

  const setPortfolioId = (portfolioId: string) => {
    // Si es asesor, no se desasigna su asesor asignado
    if (isAsesor) {
      setRawFilters(prev => ({ ...prev, portfolioId }));
      return;
    }
    // When portfolio changes, reset advisor if the advisor is not in that portfolio
    setRawFilters(prev => ({ ...prev, portfolioId, advisorId: 'todos' }));
  };

  const setAdvisorId = (advisorId: string) => {
    // Restricción de seguridad: Asesor no puede cambiar el filtro para ver a otros asesores
    if (isAsesor) return;
    setRawFilters(prev => ({ ...prev, advisorId }));
  };

  const setDateRange = (dateRange: { startDate: string; endDate: string }) => {
    setRawFilters(prev => ({ ...prev, dateRange }));
  };

  const resetFilters = () => {
    setRawFilters(DEFAULT_FILTERS);
  };

  const isFiltered =
    filters.period !== '202611' ||
    filters.portfolioId !== 'todos' ||
    (!isAsesor && filters.advisorId !== 'todos') ||
    filters.dateRange.startDate !== '' ||
    filters.dateRange.endDate !== '';

  return (
    <FilterContext.Provider
      value={{
        filters,
        setPeriod,
        setPortfolioId,
        setAdvisorId,
        setDateRange,
        resetFilters,
        isFiltered,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters debe ser utilizado dentro de un FilterProvider');
  }
  return context;
};
