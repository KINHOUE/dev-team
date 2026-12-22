import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../utils';

export type IconButtonSize = 'sm' | 'md';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Libellé accessible obligatoire (le bouton n'a pas de texte visible). */
  label: string;
  size?: IconButtonSize;
  variant?: 'ghost' | 'secondary' | 'danger';
}

const sizes: Record<IconButtonSize, string> = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base',
};

const variants = {
  ghost: 'text-text-muted hover:text-text hover:bg-surface-raised',
  secondary: 'text-text border border-border hover:border-border-strong',
  danger: 'text-danger hover:bg-danger-soft',
} as const;

/** Bouton icône — libellé accessible obligatoire, cible ≥ 36 px. */
export function IconButton({
  label,
  size = 'sm',
  variant = 'ghost',
  className,
  type = 'button',
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-md transition-colors',
        'outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:pointer-events-none',
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
