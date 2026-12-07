import { Icon } from '../../components/Icon';
import { useAccessibility } from '../../components/AccessibilityContext';

export interface FooterProps {
  onOpenAccessibility: () => void;
}

export function Footer({ onOpenAccessibility }: FooterProps) {
  const { hasCustomPrefs } = useAccessibility();

  return (
    <footer className="app-footer">
      <div className="app-footer-left">
        <span>© 2026 ESCALL Control · ESCALL Perú</span>
        <span className="app-footer-sep" aria-hidden="true">
          •
        </span>
        <span>Plataforma corporativa de gestión de cobranzas</span>
      </div>

      <button
        type="button"
        className={`app-footer-access-btn ${hasCustomPrefs ? 'is-active' : ''}`}
        onClick={onOpenAccessibility}
      >
        <Icon name="access" width={15} height={15} />
        <span>Accesibilidad</span>
      </button>
    </footer>
  );
}
