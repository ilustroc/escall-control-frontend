import React from 'react';

interface EscallLogoProps {
  variant?: 'color' | 'white';
  showBadge?: boolean;
  className?: string;
  badgeText?: string;
}

export const EscallLogo: React.FC<EscallLogoProps> = ({
  variant = 'color',
  showBadge = true,
  className = 'h-7',
  badgeText = 'Control',
}) => {
  const logoSrc = variant === 'white' ? '/escall-logo-white.png' : '/escall-logo.png';

  return (
    <div className="inline-flex items-center gap-2">
      <img
        src={logoSrc}
        alt="ESCALL Perú"
        className={`${className} w-auto object-contain select-none`}
      />
      {showBadge && (
        <span
          className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
            variant === 'white'
              ? 'bg-white/15 text-white border border-white/20'
              : 'bg-[#0035C8]/10 text-[#0035C8] border border-[#0035C8]/20'
          }`}
        >
          {badgeText}
        </span>
      )}
    </div>
  );
};
