/** Only dependencies of the visible page are loaded; metrics pages own their queries. */
export function moduleEndpoints(path: string): string[] {
  const catalogs = ['/api/catalogs/carteras'];
  switch (path) {
    case '/dashboard': return [...catalogs, '/api/catalogs/asesores'];
    case '/rendimiento-asesores': return catalogs;
    case '/promesas-pago': return [...catalogs, '/api/promises?per_page=50'];
    case '/pagos': return [...catalogs, '/api/payments?per_page=50'];
    case '/alertas': return ['/api/alerts'];
    case '/notificaciones': return ['/api/notifications', '/api/notifications/preferences'];
    case '/preferencias': return ['/api/notifications/preferences'];
    case '/centro-control': return ['/api/sync/runs'];
    case '/carga-datos':
    case '/historial-importaciones': return [...catalogs, '/api/imports'];
    case '/usuarios': return [...catalogs, '/api/admin/users'];
    case '/parametros-sistema': return catalogs;
    case '/plantillas-documentales': return ['/api/admin/templates'];
    case '/historial-documental': return ['/api/documents'];
    case '/reportes': return [...catalogs, '/api/catalogs/asesores'];
    default: return [];
  }
}
