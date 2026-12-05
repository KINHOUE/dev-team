import { useId } from 'react';
import { cx } from '../utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** Description affichée sous le libellé. */
  description?: string;
  disabled?: boolean;
}

/** Interrupteur accessible (role=switch) avec libellé cliquable. */
export function Switch({ checked, onChange, label, description, disabled }: SwitchProps) {
  const id = useId();

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium text-text">
          {label}
        </label>
        {description && <p className="text-xs text-text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-base',
          'outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:pointer-events-none',
          checked ? 'bg-accent' : 'bg-surface-raised border border-border',
        )}
      >
        <span
          className={cx(
            'inline-block h-5 w-5 rounded-full bg-accent-contrast shadow-sm transition-transform duration-base ease-standard',
            checked ? 'translate-x-5' : 'translate-x-0.5',
            !checked && 'bg-text-muted',
          )}
        />
      </button>
    </div>
  );
}
