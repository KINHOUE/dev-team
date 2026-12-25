import type { ReactNode } from 'react';
import { cx } from '@dev-team/design-system';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  className?: string;
  /** Id du titre (pour aria-labelledby de la section). */
  id?: string;
  /** Niveau de titre (h2 par défaut). */
  as?: 'h2' | 'h3';
}

/** Bloc de titre de section : sur-titre à pastille accent, titre serif, chapeau optionnel. */
export function SectionHeading({ eyebrow, title, description, className, id, as: Tag = 'h2' }: SectionHeadingProps) {
  return (
    <div className={cx('max-w-2xl', className)}>
      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-muted">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        {eyebrow}
      </p>
      <Tag
        id={id}
        className="mt-3 font-serif text-3xl font-bold tracking-[-0.02em] text-text sm:text-4xl"
      >
        {title}
      </Tag>
      {description ? <p className="mt-3 text-base leading-relaxed text-text-muted">{description}</p> : null}
    </div>
  );
}
