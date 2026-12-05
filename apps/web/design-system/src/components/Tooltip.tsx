import { useId, type ReactNode } from 'react';
import { cx } from '../utils';

export interface TooltipProps {
  /** Texte affiché au survol et au focus. */
  content: string;
  children: ReactNode;
  /** Côté d'affichage (défaut : haut). */
  side?: 'top' | 'bottom';
  className?: string;
}

/**
 * Infobulle au survol/focus — le contenu est aussi exposé via aria-describedby,
 * donc lisible au clavier et par les lecteurs d'écran (pas seulement à la souris).
 */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const id = useId();
  return (
    <span className={cx('group relative inline-flex', className)} aria-describedby={id}>
      {children}
      <span
        role="tooltip"
        id={id}
        className={cx(
          'pointer-events-none absolute left-1/2 z-tooltip w-max max-w-[15rem] -translate-x-1/2 rounded-md text-center',
          'border border-border bg-surface-raised px-2 py-1 text-xs text-text opacity-0 shadow-md',
          'transition-opacity duration-fast group-hover:opacity-100 group-focus-within:opacity-100',
          side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
        )}
      >
        {content}
      </span>
    </span>
  );
}
