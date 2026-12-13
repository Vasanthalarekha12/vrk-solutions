import React from 'react';
import { Button } from './Button';

export const ProductCardSkeleton: React.FC = () => (
  <div className="surface-card rounded-2xl p-4 flex flex-col gap-3">
    <div className="aspect-[4/3] w-full rounded-xl vrk-skeleton" />
    <div className="h-3 w-20 rounded vrk-skeleton" />
    <div className="h-4 w-full rounded vrk-skeleton" />
    <div className="h-4 w-3/4 rounded vrk-skeleton" />
    <div className="flex justify-between items-center pt-2">
      <div className="h-6 w-28 rounded vrk-skeleton" />
      <div className="h-9 w-24 rounded-lg vrk-skeleton" />
    </div>
  </div>
);

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => (
  <div className="surface-card rounded-2xl p-8 md:p-12 text-center flex flex-col items-center max-w-lg mx-auto">
    <div
      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
      style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent-primary)' }}
    >
      {icon}
    </div>
    <h3 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
      {title}
    </h3>
    <p className="text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
      {description}
    </p>
    {(actionLabel || secondaryLabel) && (
      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
        {secondaryLabel && onSecondaryAction && (
          <Button variant="outline" onClick={onSecondaryAction}>
            {secondaryLabel}
          </Button>
        )}
      </div>
    )}
  </div>
);
