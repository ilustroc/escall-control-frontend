import React, { createContext, useContext, useState } from 'react';
import { GlobalFilterState } from '../types';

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
  const [filters, setFilters] = useState<GlobalFilterState>(DEFAULT_FILTERS);

  const setPeriod = (period: string) => {
    setFilters(prev => ({ ...prev, period }));
  };

  const setPortfolioId = (portfolioId: string) => {
    // When portfolio changes, reset advisor if the advisor is not in that portfolio
    setFilters(prev => ({ ...prev, portfolioId, advisorId: 'todos' }));
  };

  const setAdvisorId = (advisorId: string) => {
    setFilters(prev => ({ ...prev, advisorId }));
  };

  const setDateRange = (dateRange: { startDate: string; endDate: string }) => {
    setFilters(prev => ({ ...prev, dateRange }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const isFiltered =
    filters.period !== '202611' ||
    filters.portfolioId !== 'todos' ||
    filters.advisorId !== 'todos' ||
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
