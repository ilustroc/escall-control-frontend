import { Icon } from '../../components/Icon';
import { useAppRouter } from '../../router/RouterContext';
import { DEFAULT_APP_PATH } from '../../router/routes';

export function Breadcrumb() {
  const { currentRoute, clientId, detailTitle, navigate } = useAppRouter();
  const isDashboard = currentRoute.path === DEFAULT_APP_PATH && !clientId;

  return (
    <nav className="app-breadcrumb" aria-label="Ruta de navegación">
      <ol className="breadcrumb-list">
        <li className="breadcrumb-item">
          <button
            type="button"
            className="breadcrumb-link"
            onClick={() => navigate(DEFAULT_APP_PATH)}
          >
            Inicio
          </button>
        </li>

        {!isDashboard && currentRoute.groupLabel && (
          <>
            <li className="breadcrumb-sep" aria-hidden="true">
              <Icon name="chevronRight" width={14} height={14} />
            </li>
            <li className="breadcrumb-item breadcrumb-group">
              <span>{currentRoute.groupLabel}</span>
            </li>
          </>
        )}

        <li className="breadcrumb-sep" aria-hidden="true">
          <Icon name="chevronRight" width={14} height={14} />
        </li>

        {clientId ? (
          <>
            <li className="breadcrumb-item">
              <button
                type="button"
                className="breadcrumb-link"
                onClick={() => navigate('/clientes')}
              >
                {currentRoute.title}
              </button>
            </li>
            <li className="breadcrumb-sep" aria-hidden="true">
              <Icon name="chevronRight" width={14} height={14} />
            </li>
            <li className="breadcrumb-item breadcrumb-current" aria-current="page">
              <span>{detailTitle || 'Ficha del cliente'}</span>
            </li>
          </>
        ) : (
          <li className="breadcrumb-item breadcrumb-current" aria-current="page">
            <span>{currentRoute.title}</span>
          </li>
        )}
      </ol>
    </nav>
  );
}
