import { cx } from '@dev-team/design-system';

interface LogoProps {
  /** Affiche la baseline sous le nom (masquée en mobile dans le header). */
  showTagline?: boolean;
  className?: string;
}

/** Monogramme « S » : carré arrondi accent, lettre claire. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" className="fill-accent" />
      <path
        d="M26.4 12.1c-1.7-2.1-4.6-3.2-8-2.7-4 .6-6.5 3.2-6.3 6.6.2 3.5 3.2 5.1 7 6.2 2.7.7 4 1.5 4.1 2.7.1 1.4-1.3 2.4-3.3 2.5-2.6.1-4.7-.8-6.2-2.7l-2.8 2.5c2.1 2.8 5.4 4.2 9.1 3.8 4.3-.4 7.1-3 7.1-6.5.1-3.5-2.8-5.3-6.8-6.4-2.7-.7-4.4-1.4-4.4-2.9 0-1.2 1.1-2.1 2.9-2.3 2-.2 3.8.6 4.9 2.1l2.7-2.9Z"
        className="fill-accent-contrast"
      />
      <rect x="9" y="30" width="22" height="2.5" rx="1.2" className="fill-accent-contrast" />
    </svg>
  );
}

/**
 * Logotype Soleya — façon Cockpit Hermes : wordmark en capitales très espacées,
 * la fin du nom dans la teinte claire de l'accent (« SOLE + YA »).
 */
export function Logo({ showTagline = false, className }: LogoProps) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-sans text-[15px] font-extrabold uppercase tracking-[0.2em] text-text">
          Sole<span className="text-accent-muted">ya</span>
        </span>
        {showTagline ? (
          <span className="mt-1.5 hidden text-[10px] font-medium uppercase tracking-[0.14em] text-text-muted sm:block">
            Chaussures pour toute la famille
          </span>
        ) : null}
      </span>
    </span>
  );
}
