import React from 'react';

interface EscallLogoProps {
  variant?: 'color' | 'white';
  showBadge?: boolean;
  className?: string;
  badgeText?: string;
}

export const EscallLogo: React.FC<EscallLogoProps> = ({
  variant = 'color',
  showBadge = false,
  className = 'h-8',
  badgeText = '',
}) => {
  const logoSrc = variant === 'white' ? '/escall-logo-white.png' : '/escall-logo.png';

  return (
    <div className="inline-flex items-center">
      <img
        src={logoSrc}
        alt="ESCALL Perú"
        className={`${className} w-auto object-contain select-none`}
      />
      {showBadge && badgeText && (
        <span
          className={`ml-2 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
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
