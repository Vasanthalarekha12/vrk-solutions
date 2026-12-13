import React from 'react';

interface SplashLoaderProps {
  visible: boolean;
}

/**
 * Startup VRK Solutions logo loading animation shown while Firebase auth & catalog initialize.
 */
export const SplashLoader: React.FC<SplashLoaderProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-300"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
      aria-label="Loading VRK Solutions"
    >
      <div className="flex flex-col items-center gap-5 px-6">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg"
          style={{
            backgroundColor: 'var(--accent-primary)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <svg viewBox="0 0 48 48" className="w-12 h-12" fill="none" aria-hidden="true">
            <path
              d="M8 13L18 35L26 19L33 35L41 13"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="vrk-logo-stroke"
            />
            <circle cx="40" cy="34" r="3.4" fill="#14B8A6" className="vrk-logo-dot" />
          </svg>
        </div>

        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <span className="font-display font-extrabold text-2xl tracking-tight" style={{ color: 'var(--text-primary)' }}>
              VRK
            </span>
            <span className="font-display font-semibold text-2xl tracking-tight" style={{ color: 'var(--accent-primary)' }}>
              SOLUTIONS
            </span>
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ color: 'var(--text-muted)' }}>
            Enterprise IT Hardware & Commerce
          </p>
        </div>

        <div className="w-44 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
          <div
            className="w-full h-full rounded-full vrk-splash-progress"
            style={{ backgroundColor: 'var(--accent-secondary)' }}
          />
        </div>
      </div>
    </div>
  );
};
