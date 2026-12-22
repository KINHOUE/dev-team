import { cx } from '../utils';

export interface SkeletonProps {
  /** Classes de dimensionnement, ex. « h-4 w-32 ». */
  className?: string;
  /** Texte lu par les lecteurs d'écran (par défaut : chargement). */
  label?: string;
}

/** Bloc de chargement — n'annonce rien visuellement, seulement via aria-label. */
export function Skeleton({ className, label = 'Chargement…' }: SkeletonProps) {
  return (
    <span
      role="status"
      aria-label={label}
      aria-live="polite"
      className={cx('block animate-pulse rounded-md bg-surface-raised', className)}
    />
  );
}
