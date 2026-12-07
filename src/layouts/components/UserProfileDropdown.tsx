import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { Session } from '../../features/auth/demoAuth';
import { useAppRouter } from '../../router/RouterContext';
import { isApiMode } from '../../services/apiConfig';
import { ALL_ROLES } from '../../types/roles';
import type { UserRole } from '../../types/roles';

export interface UserProfileDropdownProps {
  session: Session;
  onSwitchDemoRole: (role: UserRole) => void;
  onOpenAccessibility: () => void;
  onLogout: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserProfileDropdown({
  session,
  onSwitchDemoRole,
  onOpenAccessibility,
  onLogout,
}: UserProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const { navigate } = useAppRouter();

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLButtonElement>(null);

  const initials = getInitials(session.name);

  const dismiss = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="header-dropdown-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`profile-trigger ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-controls="user-profile-menu"
        aria-haspopup="menu"
        onClick={() => (open ? dismiss() : setOpen(true))}
      >
        <span className="profile-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="profile-identity">
          <strong className="profile-name">{session.name}</strong>
          <span className="profile-role">{session.role}</span>
        </span>
        <Icon
          name="chevronDown"
          width={16}
          height={16}
          className={`profile-chevron ${open ? 'is-rotated' : ''}`}
        />
      </button>

      {open && (
        <div
          id="user-profile-menu"
          className="header-popover profile-popover"
          role="menu"
          aria-label="Menú de usuario"
        >
          <div className="profile-menu-summary">
            <span className="profile-avatar profile-avatar--lg" aria-hidden="true">
              {initials}
            </span>
            <div className="profile-menu-meta">
              <strong>{session.name}</strong>
              <span>{session.email}</span>
              <span className="profile-role-badge">{session.role}</span>
            </div>
          </div>

          <div className="profile-menu-list">
            <button
              ref={firstItemRef}
              type="button"
              role="menuitem"
              className="profile-menu-item"
              onClick={() => {
                setOpen(false);
                navigate('/mi-perfil');
              }}
            >
              <Icon name="user" width={17} height={17} />
              <span>Mi perfil</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="profile-menu-item"
              onClick={() => {
                setOpen(false);
                navigate('/preferencias');
              }}
            >
              <Icon name="sliders" width={17} height={17} />
              <span>Preferencias</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="profile-menu-item"
              onClick={() => {
                setOpen(false);
                onOpenAccessibility();
              }}
            >
              <Icon name="access" width={17} height={17} />
              <span>Accesibilidad y voz</span>
            </button>
          </div>

          {!isApiMode() && !import.meta.env.PROD && (
            <div className="profile-role-demo-switch" aria-label="Cambio de perfil local">
              <span className="profile-role-demo-label">Cambiar perfil</span>
              <div className="profile-role-demo-buttons profile-role-demo-buttons--grid">
                {ALL_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={`role-switch-chip ${session.role === role ? 'is-selected' : ''}`}
                    aria-pressed={session.role === role}
                    onClick={() => {
                      onSwitchDemoRole(role);
                      setOpen(false);
                    }}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="profile-menu-footer">
            <button
              type="button"
              role="menuitem"
              className="profile-menu-item profile-menu-item--danger"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              <Icon name="logout" width={17} height={17} />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
