import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
}

/**
 * Modular VRK Solutions logo mark — designed for crisp scaling in Light & Dark themes
 * and straightforward replacement when final brand SVG is supplied.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, subtitle }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
        style={{
          backgroundColor: 'var(--accent-primary)',
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none" aria-hidden="true">
          <path
            d="M6 9.5L13.5 26.5L19.5 14L24.5 26.5L30.5 9.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="25.5" r="2.6" fill="#14B8A6" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className="font-display font-extrabold text-[17px] tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              VRK
            </span>
            <span
              className="font-display font-semibold text-[17px] tracking-tight"
              style={{ color: 'var(--accent-primary)' }}
            >
              SOLUTIONS
            </span>
          </div>
          <p
            className="text-[10px] font-medium uppercase tracking-[0.14em] mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            {subtitle ?? 'Enterprise IT & Hardware'}
          </p>
        </div>
      )}
    </div>
  );
};
