import { useEffect, useRef, useState } from 'react';
import { SCALE_OPTIONS, useAccessibility } from './AccessibilityContext';
import { Icon } from './Icon';

export interface AccessibilityPanelProps {
  /** Controlled open state when rendered as a standalone overlay (e.g. inside AppLayout) */
  controlledOpen?: boolean;
  onControlledClose?: () => void;
  /** Hide the default floating trigger button when controlled externally */
  hideTrigger?: boolean;
}

function buildCurrentScreenSummary(): string {
  const title = document.querySelector('main h1, h1')?.textContent?.trim();
  const subtitle = document.querySelector('.module-page-desc, .welcome-greeting-copy')?.textContent?.trim();
  const kpiCards = Array.from(document.querySelectorAll('.module-kpi-card'))
    .slice(0, 4)
    .map((card) => {
      const label = card.querySelector('.module-kpi-label')?.textContent?.trim();
      const val = card.querySelector('.module-kpi-value')?.textContent?.trim();
      return label && val ? `${label}: ${val}` : '';
    })
    .filter(Boolean);

  const parts = [
    title ? `Pantalla actual: ${title}.` : 'ESCALL Control.',
    subtitle ? subtitle : '',
    kpiCards.length > 0 ? `Indicadores visibles: ${kpiCards.join('. ')}.` : '',
  ].filter(Boolean);

  return parts.join(' ');
}

export function AccessibilityPanel({
  controlledOpen,
  onControlledClose,
  hideTrigger = false,
}: AccessibilityPanelProps = {}) {
  const {
    scale,
    contrast,
    reducedMotion,
    hasCustomPrefs,
    speechSupported,
    isSpeaking,
    setScale,
    setContrast,
    setReducedMotion,
    resetPreferences,
    speakText,
    stopSpeaking,
  } = useAccessibility();

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof controlledOpen === 'boolean';
  const open = isControlled ? controlledOpen : internalOpen;

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const dismiss = () => {
    if (isControlled) {
      onControlledClose?.();
    } else {
      setInternalOpen(false);
      triggerRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        if (isControlled) {
          onControlledClose?.();
        } else {
          setInternalOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open, isControlled, onControlledClose]);

  const panelBody = (
    <section
      id="access-panel"
      className={`access-panel ${hideTrigger ? 'access-panel--modal' : ''}`}
      role="dialog"
      aria-modal={hideTrigger}
      aria-labelledby="access-panel-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <div className="access-panel-header">
        <div className="access-panel-title-group">
          <Icon name="access" width={18} height={18} />
          <strong id="access-panel-title">Preferencias de accesibilidad</strong>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="icon-button access-close-btn"
          aria-label="Cerrar panel de accesibilidad"
          onClick={dismiss}
        >
          <Icon name="close" width={18} height={18} />
        </button>
      </div>

      <div className="access-section">
        <p className="access-label" id="font-scale-label">
          Tamaño del texto
        </p>
        <div
          className="scale-options"
          role="group"
          aria-labelledby="font-scale-label"
        >
          {SCALE_OPTIONS.map((value) => (
            <button
              type="button"
              key={value}
              className="scale-btn"
              aria-pressed={scale === value}
              onClick={() => setScale(value)}
            >
              {value}%
            </button>
          ))}
        </div>
      </div>

      <div className="access-section access-toggles">
        <label className="access-toggle-row">
          <span className="access-toggle-text">
            <strong>Alto contraste</strong>
            <small>Elimina transparencias y maximiza legibilidad (WCAG AA)</small>
          </span>
          <input
            type="checkbox"
            checked={contrast}
            onChange={(event) => setContrast(event.target.checked)}
          />
        </label>

        <label className="access-toggle-row">
          <span className="access-toggle-text">
            <strong>Reducir animaciones</strong>
            <small>Desactiva movimientos decorativos</small>
          </span>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(event) => setReducedMotion(event.target.checked)}
          />
        </label>
      </div>

      {/* Web Speech API Section */}
      <div className="access-section access-speech-section">
        <p className="access-label">Lectura por voz (Web Speech API)</p>
        {speechSupported ? (
          <>
            <div className="access-speech-actions">
              <button
                type="button"
                className="btn-secondary-outline"
                onClick={() => speakText(buildCurrentScreenSummary())}
              >
                <Icon name="volume" width={15} height={15} />
                <span>Leer pantalla actual</span>
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                disabled={!isSpeaking}
                onClick={stopSpeaking}
              >
                <Icon name="volumeOff" width={15} height={15} />
                <span>Detener</span>
              </button>
            </div>
            <p className="access-speech-note">
              Síntesis de voz bajo demanda en español. Complementa, pero no sustituye,
              lectores de pantalla dedicados como NVDA o JAWS.
            </p>
          </>
        ) : (
          <p className="access-speech-note">
            Este navegador no soporta speechSynthesis (Web Speech API).
          </p>
        )}
      </div>

      <div className="access-panel-footer">
        <button
          type="button"
          className="access-reset-btn"
          onClick={resetPreferences}
        >
          <Icon name="reset" width={15} height={15} />
          <span>Restaurar preferencias</span>
        </button>
      </div>
    </section>
  );

  if (hideTrigger) {
    if (!open) return null;
    return (
      <div className="access-modal-backdrop" role="presentation">
        <div ref={wrapRef} className="access-modal-container">
          {panelBody}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="access-wrap">
      <button
        ref={triggerRef}
        className={`access-trigger ${hasCustomPrefs ? 'access-trigger--active' : ''}`}
        type="button"
        aria-expanded={open}
        aria-controls="access-panel"
        aria-haspopup="dialog"
        onClick={() => (open ? dismiss() : setInternalOpen(true))}
      >
        <Icon name="access" width={18} height={18} />
        <span>Accesibilidad</span>
        {hasCustomPrefs && (
          <span className="access-active-dot" aria-hidden="true" />
        )}
      </button>

      {open && panelBody}
    </div>
  );
}
