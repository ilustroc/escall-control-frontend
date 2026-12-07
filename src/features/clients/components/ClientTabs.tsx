import { useRef } from 'react';
import { Icon } from '../../../components/Icon';
import type { IconName } from '../../../components/Icon';

export type ClientTabId =
  | 'resumen'
  | 'operaciones'
  | 'telefonos'
  | 'gestiones'
  | 'promesas'
  | 'pagos'
  | 'documentos';

export interface ClientTabItem {
  id: ClientTabId;
  label: string;
  icon: IconName;
  count?: number;
}

export interface ClientTabsProps {
  tabs: ClientTabItem[];
  activeTab: ClientTabId;
  onChange: (tabId: ClientTabId) => void;
}

export function ClientTabs({ tabs, activeTab, onChange }: ClientTabsProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      onChange(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    }
  };

  return (
    <div className="client-tabs-bar" role="tablist" aria-label="Secciones de la ficha del cliente">
      {tabs.map((tab, index) => {
        const isSelected = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            id={`client-tab-${tab.id}`}
            type="button"
            role="tab"
            className={`client-tab-btn ${isSelected ? 'is-active' : ''}`}
            aria-selected={isSelected}
            aria-controls={`client-tabpanel-${tab.id}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <Icon name={tab.icon} width={16} height={16} />
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="client-tab-count">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
