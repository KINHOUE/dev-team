import { cx } from '../utils';

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  /** Affiche le pourcentage à droite du libellé. */
  showValue?: boolean;
}

const tones = {
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
} as const;

const heights = { sm: 'h-1.5', md: 'h-2.5' } as const;

/** Barre de progression accessible (role=progressbar). */
export function Progress({
  value,
  max = 100,
  label,
  tone = 'accent',
  size = 'md',
  showValue = false,
}: ProgressProps) {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div className="flex flex-col gap-1">
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="text-text-muted">{label}</span>}
          {showValue && <span className="tabular-nums text-text-muted">{Math.round(percent)} %</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className={cx('w-full overflow-hidden rounded-full bg-surface-raised', heights[size])}
      >
        <div
          className={cx('h-full rounded-full transition-[width] duration-base', tones[tone])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
