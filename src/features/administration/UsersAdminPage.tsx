import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../components/Icon';
import { useDemoStore } from '../../context/DemoStoreContext';
import { apiFetch, isApiMode } from '../../services/apiConfig';
import type { AdminUserRecord } from '../../types/domain';
import { ALL_ROLES } from '../../types/roles';
import type { UserRole } from '../../types/roles';
import { formatDatePE } from '../../utils/formatters';
import type { Session } from '../auth/demoAuth';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UsersAdminPage({ session }: { session: Session }) {
  const { users, userAudit, portfolios, createUser, updateUser, toggleUserStatus, reloadStore } = useDemoStore();
  const portfolioNames = useMemo(() => portfolios.map((p) => p.name), [portfolios]);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [portfolioFilter, setPortfolioFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState('');
  const [activityModal, setActivityModal] = useState<{
    userName: string;
    interactionsCount: number;
    lastLoginAt: string | null;
    logs: Array<{ id: string; action: string; createdAt: string | null }>;
  } | null>(null);

  useEffect(() => {
    if (isApiMode() && users.length === 0) {
      reloadStore();
    }
  }, [users.length, reloadStore]);

  // Modal Create / Edit
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Asesor');
  const [portfolio, setPortfolio] = useState<string>('Todas las carteras');
  const [formError, setFormError] = useState('');

  const handleResetPassword = async (user: AdminUserRecord) => {
    if (!isApiMode()) return;
    try {
      const res = await apiFetch<{ message: string; data?: { temporaryPassword?: string | null } }>(
        `/api/admin/users/${encodeURIComponent(user.id)}/reset-password`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      const temp = res.data?.temporaryPassword
        ? ` Clave temporal: ${res.data.temporaryPassword}`
        : '';
      setFeedback(`Contraseña restablecida para "${user.fullName}".${temp}`);
      setTimeout(() => setFeedback(''), 8000);
    } catch {
      setFeedback('No se pudo restablecer la contraseña.');
      setTimeout(() => setFeedback(''), 4000);
    }
  };

  const handleViewActivity = async (user: AdminUserRecord) => {
    if (!isApiMode()) return;
    try {
      const res = await apiFetch<{
        data: {
          interactionsCount: number;
          lastLoginAt: string | null;
          auditLogs: Array<{ id: string; action: string; createdAt: string | null }>;
        };
      }>(`/api/admin/users/${encodeURIComponent(user.id)}/activity`);
      setActivityModal({
        userName: user.fullName,
        interactionsCount: res.data.interactionsCount ?? 0,
        lastLoginAt: res.data.lastLoginAt ?? null,
        logs: res.data.auditLogs ?? [],
      });
    } catch {
      setFeedback('No se pudo consultar la actividad del usuario.');
      setTimeout(() => setFeedback(''), 3500);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (portfolioFilter !== 'ALL' && u.portfolio !== portfolioFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (q && !`${u.fullName} ${u.email} ${u.portfolio}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [users, query, roleFilter, portfolioFilter, statusFilter]);

  const openModal = (user?: AdminUserRecord) => {
    setFormError('');
    if (user) {
      setEditingUser(user);
      setFullName(user.fullName);
      setEmail(user.email);
      setRole(user.role);
      setPortfolio(user.portfolio);
    } else {
      setEditingUser(null);
      setFullName('');
      setEmail('');
      setRole('Asesor');
      setPortfolio(portfolioNames[0] ?? 'Todas las carteras');
    }
    setShowModal(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 3) {
      setFormError('Ingrese un nombre completo válido (mínimo 3 caracteres).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Ingrese un correo electrónico corporativo válido.');
      return;
    }

    if (editingUser) {
      updateUser(
        editingUser.id,
        {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          role,
          portfolio: role === 'Administrador' ? 'Todas las carteras' : portfolio,
        },
        session.name
      );
      setFeedback(`Usuario "${fullName.trim()}" actualizado correctamente.`);
    } else {
      createUser(
        {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          role,
          portfolio: role === 'Administrador' ? 'Todas las carteras' : portfolio,
          status: 'Activo',
          advisorId: role === 'Asesor' ? `ASE-DEMO-${users.length + 1}` : undefined,
        },
        session.name
      );
      setFeedback(`Usuario "${fullName.trim()}" creado.`);
    }

    setShowModal(false);
    setTimeout(() => setFeedback(''), 3500);
  };

  return (
    <div className="module-page">
      <header className="module-page-header">
        <h1 className="module-page-title">Usuarios</h1>

        <div className="module-header-actions">
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => openModal()}
          >
            <Icon name="plus" width={16} height={16} />
            <span>Crear usuario</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="inline-feedback inline-feedback--success" role="status">
          <Icon name="checkCircle" width={16} height={16} />
          <span>{feedback}</span>
        </div>
      )}

      <section className="module-toolbar-card">
        <div className="toolbar-filters-row">
          <label className="filter-field filter-field--grow">
            <span>Buscar usuario o correo</span>
            <input
              type="search"
              placeholder="Ej. Andrea, usuario@escallperu.com..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <label className="filter-field">
            <span>Rol</span>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="ALL">Todos los roles</option>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Cartera</span>
            <select
              value={portfolioFilter}
              onChange={(e) => setPortfolioFilter(e.target.value)}
            >
              <option value="ALL">Todas</option>
              {portfolioNames.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span>Estado</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </label>
        </div>
      </section>

      <section className="module-card">
        <div className="module-card-header">
          <h2 className="module-card-title">Cuentas ({filtered.length})</h2>
        </div>

        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Cartera asignada</th>
                <th>Último acceso</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="user-identity-cell">
                      <span className="user-avatar-chip" aria-hidden="true">
                        {getInitials(user.fullName)}
                      </span>
                      <div>
                        <strong>{user.fullName}</strong>
                        <div className="cell-subtext mono-cell">ID #{user.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="mono-cell">{user.email}</td>
                  <td>
                    <span className="status-pill status-pill--info">{user.role}</span>
                  </td>
                  <td>{user.portfolio}</td>
                  <td className="mono-cell">
                    {user.lastAccess ? formatDatePE(user.lastAccess) : 'Sin acceso'}
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        user.status === 'Activo'
                          ? 'status-pill--success'
                          : 'status-pill--neutral'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions-inline">
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => openModal(user)}
                      >
                        Editar
                      </button>
                      {isApiMode() && (
                        <>
                          <button
                            type="button"
                            className="table-action-link"
                            title="Restablecer contraseña y revocar sesiones"
                            onClick={() => void handleResetPassword(user)}
                          >
                            Clave
                          </button>
                          <button
                            type="button"
                            className="table-action-link"
                            title="Consultar actividad auditada"
                            onClick={() => void handleViewActivity(user)}
                          >
                            Actividad
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="table-action-link"
                        onClick={() => {
                          toggleUserStatus(user.id, session.name);
                          setFeedback(
                            `Estado de "${user.fullName}" cambiado a ${
                              user.status === 'Activo' ? 'Inactivo' : 'Activo'
                            }.`
                          );
                          setTimeout(() => setFeedback(''), 3500);
                        }}
                      >
                        {user.status === 'Activo' ? 'Desactivar' : 'Activar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="module-card" aria-labelledby="user-audit-title">
        <div className="module-card-header">
          <div>
            <h2 id="user-audit-title" className="module-card-title">
              Historial básico de cambios
            </h2>
            <p className="module-card-subtitle">
              Auditoría cronológica de creaciones, ediciones y cambios de estado.
            </p>
          </div>
        </div>
        <div className="table-scroll-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha y hora</th>
                <th>Responsable</th>
                <th>Acción</th>
                <th>Usuario afectado</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {userAudit.slice(0, 8).map((entry) => (
                <tr key={entry.id}>
                  <td className="mono-cell">{formatDatePE(entry.timestamp)}</td>
                  <td>{entry.actor}</td>
                  <td>
                    <span className="status-pill status-pill--neutral">{entry.action}</span>
                  </td>
                  <td>
                    <strong>{entry.targetUser}</strong>
                  </td>
                  <td>{entry.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {activityModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setActivityModal(null)}
        >
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <h2 id="activity-modal-title">Actividad · {activityModal.userName}</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar actividad"
                onClick={() => setActivityModal(null)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>
            <div className="detail-grid-2" style={{ marginBottom: 14 }}>
              <div className="mini-stat-box">
                <span>Gestiones registradas</span>
                <strong>{activityModal.interactionsCount.toLocaleString('es-PE')}</strong>
              </div>
              <div className="mini-stat-box">
                <span>Último acceso (America/Lima)</span>
                <strong>{activityModal.lastLoginAt ?? 'Sin acceso registrado'}</strong>
              </div>
            </div>
            <div className="table-scroll-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Fecha (Lima)</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {activityModal.logs.map((l) => (
                    <tr key={l.id}>
                      <td className="mono-cell">{l.createdAt ?? '—'}</td>
                      <td>
                        <span className="status-pill status-pill--neutral">{l.action}</span>
                      </td>
                    </tr>
                  ))}
                  {activityModal.logs.length === 0 && (
                    <tr>
                      <td colSpan={2} className="table-empty-cell">
                        Sin eventos de auditoría recientes.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop" role="presentation" onClick={() => setShowModal(false)}>
          <section
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="modal-header">
              <h2 id="user-modal-title">
                {editingUser ? 'Editar usuario' : 'Nuevo usuario'}
              </h2>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar formulario de usuario"
                onClick={() => setShowModal(false)}
              >
                <Icon name="close" width={18} height={18} />
              </button>
            </header>

            <form className="modal-form" onSubmit={handleSubmit}>
              <label className="filter-field">
                <span>Nombre completo *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nombre y apellidos"
                />
              </label>

              <label className="filter-field">
                <span>Correo corporativo *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@escallperu.com"
                />
              </label>

              <div className="detail-grid-2">
                <label className="filter-field">
                  <span>Rol asignado</span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="filter-field">
                  <span>Cartera asignada</span>
                  <select
                    value={portfolio}
                    disabled={role === 'Administrador'}
                    onChange={(e) => setPortfolio(e.target.value)}
                  >
                    <option value="Todas las carteras">Todas las carteras</option>
                    {portfolioNames.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {formError && (
                <div className="inline-feedback inline-feedback--error" role="alert">
                  <span>{formError}</span>
                </div>
              )}

              <footer className="modal-footer">
                <button type="submit" className="btn-primary-action">
                  <Icon name="check" width={16} height={16} />
                  <span>{editingUser ? 'Guardar cambios' : 'Crear usuario'}</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
