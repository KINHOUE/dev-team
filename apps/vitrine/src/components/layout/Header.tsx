import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IconButton, cx } from '@dev-team/design-system';
import { identity } from '../../content/site';
import { shopStatus } from '../../lib/hours';
import { buildTelLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';

const NAV_ITEMS = [
  { hash: '#collection', label: 'Collection' },
  { hash: '#boutique', label: 'La boutique' },
  { hash: '#avis', label: 'Avis' },
  { hash: '#faq', label: 'FAQ' },
];

const NAV_PILL =
  'inline-flex min-h-touch items-center rounded-lg border border-transparent px-3 text-[13px] font-medium text-text-muted transition-colors hover:border-border hover:bg-surface-raised hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

/** Pastille « Ouvert / Fermé » calculée sur l'heure d'Abidjan (GMT). */
function StatusPill({ className }: { className?: string }) {
  const [status, setStatus] = useState(() => shopStatus());

  useEffect(() => {
    const timer = window.setInterval(() => setStatus(shopStatus()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span
      className={cx(
        'items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-text-muted',
        className,
      )}
      data-testid="shop-status"
      data-open={status.open ? 'true' : 'false'}
    >
      <span
        aria-hidden="true"
        className={cx(
          'h-2 w-2 rounded-full',
          status.open ? 'bg-success shadow-[0_0_8px] shadow-success' : 'bg-danger',
        )}
      />
      <span>
        <span className="font-semibold text-text">{status.label}</span> · {status.detail}
      </span>
    </span>
  );
}

/** En-tête collant vitreux : logotype, onglets-pills, pastille d'ouverture, CTA « Appeler », menu mobile. */
export function Header() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const location = useLocation();
  const isHome = location.pathname === '/';

  // Barre de progression de lecture (écrite directement dans le DOM, sans
  // re-rendu à chaque défilement) + onglet actif selon la section visible.
  useEffect(() => {
    if (!isHome) {
      setActiveSection(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;

      let current: string | null = null;
      for (const item of NAV_ITEMS) {
        const id = item.hash.slice(1);
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      }
      setActiveSection(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isHome]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const tel = buildTelLink();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-touch items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label={`${identity.brand} — retour à l'accueil`}
          onClick={() => setOpen(false)}
        >
          <Logo showTagline />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isHome && activeSection === item.hash.slice(1);
            const className = cx(NAV_PILL, active && 'border-accent/40 bg-accent/15 text-accent-muted');
            return isHome ? (
              <a
                key={item.hash}
                href={item.hash}
                className={className}
                aria-current={active ? 'location' : undefined}
                data-active={active ? 'true' : 'false'}
              >
                {item.label}
              </a>
            ) : (
              <Link key={item.hash} to={`/${item.hash}`} className={className}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <StatusPill className="hidden lg:inline-flex" />

          <a
            href={tel}
            className="inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-10px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-5"
          >
            <Icon name="phone" className="h-4 w-4" />
            Appeler
          </a>

          <IconButton
            label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            size="md"
            variant="secondary"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
          </IconButton>
        </div>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-border bg-surface px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Navigation mobile" className="flex flex-col">
            {NAV_ITEMS.map((item) =>
              isHome ? (
                <a
                  key={item.hash}
                  href={item.hash}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-touch items-center justify-between border-b border-border px-1 text-base font-medium text-text last:border-b-0 hover:text-accent-muted"
                >
                  {item.label}
                  <Icon name="arrow-right" className="h-4 w-4 text-text-muted" />
                </a>
              ) : (
                <Link
                  key={item.hash}
                  to={`/${item.hash}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-touch items-center justify-between border-b border-border px-1 text-base font-medium text-text last:border-b-0 hover:text-accent-muted"
                >
                  {item.label}
                  <Icon name="arrow-right" className="h-4 w-4 text-text-muted" />
                </Link>
              ),
            )}
          </nav>
          <StatusPill className="mt-4 inline-flex" />
          <a
            href={tel}
            className={cx(
              'mt-3 inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-lg',
              'bg-accent px-5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover',
            )}
          >
            <Icon name="phone" className="h-4 w-4" />
            Appeler — {identity.phoneDisplay}
          </a>
        </div>
      ) : null}

      {isHome ? (
        <span
          ref={progressRef}
          aria-hidden="true"
          data-testid="scroll-progress"
          className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-accent via-accent-muted to-info"
          style={{ transform: 'scaleX(0)' }}
        />
      ) : null}
    </header>
  );
}
