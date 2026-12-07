import { useState } from 'react';

export interface BrandLogoProps {
  compact?: boolean;
  showTag?: boolean;
  collapsed?: boolean;
}

export function BrandLogo({
  compact = false,
  showTag = true,
  collapsed = false,
}: BrandLogoProps) {
  const [originalFailed, setOriginalFailed] = useState(false);
  const [whiteFailed, setWhiteFailed] = useState(false);

  return (
    <div
      className={`brand-logo-wrap ${compact ? 'brand-logo-wrap--compact' : ''} ${collapsed ? 'brand-logo-wrap--collapsed' : ''}`}
      aria-label="ESCALL Perú — ESCALL Control"
    >
      <span className="brand-surface-light">
        {originalFailed ? (
          <strong className="brand-fallback">ESCALL PERÚ</strong>
        ) : (
          <img
            className="brand-logo-img"
            src="/escall-logo-original.png"
            alt="Logotipo original de ESCALL Perú"
            onError={() => setOriginalFailed(true)}
          />
        )}
      </span>

      <span className="brand-surface-contrast" aria-hidden="true">
        {whiteFailed ? (
          <strong className="brand-fallback">ESCALL PERÚ</strong>
        ) : (
          <img
            className="brand-logo-img"
            src="/escall-logo-white.png"
            alt="Logotipo de ESCALL Perú en alto contraste"
            onError={() => setWhiteFailed(true)}
          />
        )}
      </span>

      {showTag && !collapsed && (
        <>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-product-tag">CONTROL</span>
        </>
      )}
    </div>
  );
}
