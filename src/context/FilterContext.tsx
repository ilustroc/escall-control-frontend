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
  const { role } = useAuth();
  const isAsesor = role === 'asesor';

  const [rawFilters, setRawFilters] = useState<GlobalFilterState>(DEFAULT_FILTERS);

  // Los asesores no tienen cartera asignada individualmente ni fija.
  // Los filtros operativos de periodo y cartera aplican libremente.
  const filters = useMemo<GlobalFilterState>(() => {
    return rawFilters;
  }, [rawFilters]);

  const setPeriod = (period: string) => {
    setRawFilters(prev => ({ ...prev, period }));
  };

  const setPortfolioId = (portfolioId: string) => {
    setRawFilters(prev => ({ ...prev, portfolioId, advisorId: 'todos' }));
  };

  const setAdvisorId = (advisorId: string) => {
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
