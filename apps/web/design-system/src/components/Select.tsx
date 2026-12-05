import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cx } from '../utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  /** Texte de l'option vide (si `allowEmpty`). */
  placeholder?: string;
}

/** Liste déroulante native — accessible, sans dépendance. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, options, className, id, placeholder, ...props },
  ref,
) {
  const selectId = id ?? `select-${label ? label.replace(/\s+/g, '-').toLowerCase() : 'field'}`;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={cx(
            'h-10 w-full appearance-none rounded-md border bg-surface pl-3 pr-8 text-sm text-text transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent',
            error ? 'border-danger' : 'border-border-strong',
            className,
          )}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-text-muted"
        >
          ▾
        </span>
      </div>
      {error && (
        <p id={`${selectId}-error`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
});
