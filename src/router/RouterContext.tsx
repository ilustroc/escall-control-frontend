import { cancelRouteRequests } from '../services/apiConfig';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_APP_PATH, findRouteByPath } from './routes';
import type { AppRouteMeta } from './routes';

interface LocationState {
  pathname: string;
  search: string;
}

interface RouterContextValue {
  currentPath: string;
  search: string;
  currentRoute: AppRouteMeta;
  clientId: string | null;
  detailTitle: string | null;
  setDetailTitle: (title: string | null) => void;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function extractClientId(pathname: string): string | null {
  const match = pathname.match(/^\/clientes\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function normalizeTo(to: string): LocationState {
  const [rawPath, rawSearch = ''] = to.split('?');
  const cleanedPath = rawPath.replace(/\/+$/, '') || DEFAULT_APP_PATH;
  const search = rawSearch ? `?${rawSearch}` : '';

  if (extractClientId(cleanedPath)) {
    return { pathname: cleanedPath, search };
  }

  return {
    pathname: findRouteByPath(cleanedPath).path,
    search,
  };
}

function getInitialLocation(): LocationState {
  if (typeof window === 'undefined') {
    return { pathname: DEFAULT_APP_PATH, search: '' };
  }
  const pathname = window.location.pathname;
  if (!pathname || pathname === '/') {
    return { pathname: DEFAULT_APP_PATH, search: '' };
  }
  return normalizeTo(`${pathname}${window.location.search}`);
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>(getInitialLocation);
  const [detailTitle, setDetailTitle] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      cancelRouteRequests();
      setLocation(normalizeTo(`${window.location.pathname}${window.location.search}`));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      const next = normalizeTo(to);
      if (`${window.location.pathname}${window.location.search}` !== `${next.pathname}${next.search}`) cancelRouteRequests();
      setLocation(next);

      if (!extractClientId(next.pathname)) {
        setDetailTitle(null);
      }

      const fullUrl = `${next.pathname}${next.search}`;
      if (
        typeof window !== 'undefined' &&
        `${window.location.pathname}${window.location.search}` !== fullUrl
      ) {
        if (options?.replace) {
          window.history.replaceState({}, '', fullUrl);
        } else {
          window.history.pushState({}, '', fullUrl);
        }
      }
    },
    []
  );

  const clientId = useMemo(
    () => extractClientId(location.pathname),
    [location.pathname]
  );

  const currentRoute = useMemo(() => {
    if (clientId) {
      return findRouteByPath('/clientes');
    }
    return findRouteByPath(location.pathname);
  }, [location.pathname, clientId]);

  useEffect(() => {
    if (clientId) {
      document.title = detailTitle
        ? `ESCALL Control | ${detailTitle}`
        : 'ESCALL Control | Ficha del cliente';
    } else {
      document.title = `ESCALL Control | ${currentRoute.title}`;
    }
  }, [clientId, detailTitle, currentRoute.title]);

  const value = useMemo(
    () => ({
      currentPath: location.pathname,
      search: location.search,
      currentRoute,
      clientId,
      detailTitle,
      setDetailTitle,
      navigate,
    }),
    [location.pathname, location.search, currentRoute, clientId, detailTitle, navigate]
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useAppRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useAppRouter must be used inside RouterProvider');
  }
  return ctx;
}
