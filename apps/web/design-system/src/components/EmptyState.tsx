import type { ReactNode } from 'react';
import { cx } from '../utils';

export interface EmptyStateProps {
  /** Illustration ou icône (facultatif). */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Action principale (bouton, lien…). */
  action?: ReactNode;
  className?: string;
}

/** État vide homogène : jamais une simple ligne de texte grise perdue. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cx('flex flex-col items-center gap-2 px-4 py-8 text-center', className)}>
      {icon && <div className="mb-1 text-text-muted">{icon}</div>}
      <p className="text-sm font-semibold text-text">{title}</p>
      {description && <p className="max-w-xs text-xs text-text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
