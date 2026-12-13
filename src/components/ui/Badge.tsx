import React from 'react';

export type BadgeTone = 'neutral' | 'primary' | 'teal' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

const TONE_STYLES: Record<BadgeTone, React.CSSProperties> = {
  neutral: {
    backgroundColor: 'var(--bg-subtle)',
    color: 'var(--text-secondary)',
    borderColor: 'var(--border-subtle)',
  },
  primary: {
    backgroundColor: 'var(--accent-primary-soft)',
    color: 'var(--accent-primary)',
    borderColor: 'transparent',
  },
  teal: {
    backgroundColor: 'var(--accent-secondary-soft)',
    color: 'var(--accent-secondary)',
    borderColor: 'transparent',
  },
  success: {
    backgroundColor: 'var(--status-success-bg)',
    color: 'var(--status-success)',
    borderColor: 'transparent',
  },
  warning: {
    backgroundColor: 'var(--status-warning-bg)',
    color: 'var(--status-warning)',
    borderColor: 'transparent',
  },
  danger: {
    backgroundColor: 'var(--status-danger-bg)',
    color: 'var(--status-danger)',
    borderColor: 'transparent',
  },
  info: {
    backgroundColor: 'var(--status-info-bg)',
    color: 'var(--status-info)',
    borderColor: 'transparent',
  },
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', dot = false, className = '', children }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border whitespace-nowrap ${className}`}
      style={TONE_STYLES[tone]}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
};
