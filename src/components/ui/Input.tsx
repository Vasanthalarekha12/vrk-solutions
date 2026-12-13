import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  leftIcon,
  rightElement,
  className = '',
  id,
  ...rest
}) => {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
          {label}
          {rest.required && <span style={{ color: 'var(--status-danger)' }}> *</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 pointer-events-none flex items-center" style={{ color: 'var(--text-muted)' }}>
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full h-10 rounded-[9px] text-sm transition-colors outline-none ${
            leftIcon ? 'pl-9' : 'pl-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'}`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: `1px solid ${error ? 'var(--status-danger)' : 'var(--border-strong)'}`,
          }}
          {...rest}
        />
        {rightElement && <span className="absolute right-2.5 flex items-center">{rightElement}</span>}
      </div>
      {error ? (
        <p className="text-xs font-medium" style={{ color: 'var(--status-danger)' }}>
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, error, options, className = '', id, ...rest }) => {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
          {label}
        </label>
      )}
      <select
        id={selectId}
        className="w-full h-10 px-3 rounded-[9px] text-sm outline-none cursor-pointer"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          border: `1px solid ${error ? 'var(--status-danger)' : 'var(--border-strong)'}`,
        }}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-xs font-medium" style={{ color: 'var(--status-danger)' }}>
          {error}
        </p>
      )}
    </div>
  );
};
