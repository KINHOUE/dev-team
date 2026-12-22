import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IconButton, cx } from '@dev-team/design-system';
import { identity } from '../../content/site';
import { buildTelLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';

const NAV_ITEMS = [
  { hash: '#collection', label: 'Collection' },
  { hash: '#boutique', label: 'La boutique' },
  { hash: '#avis', label: 'Avis' },
  { hash: '#faq', label: 'FAQ' },
];

/** En-tête collant : logotype, navigation par ancres, CTA « Appeler », menu mobile. */
export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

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
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-touch items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          aria-label={`${identity.brand} — retour à l'accueil`}
          onClick={() => setOpen(false)}
        >
          <Logo showTagline />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) =>
            isHome ? (
              <a
                key={item.hash}
                href={item.hash}
                className="inline-flex min-h-touch items-center rounded-sm px-3 text-sm font-medium text-text-muted transition-colors hover:bg-background hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.hash}
                to={`/${item.hash}`}
                className="inline-flex min-h-touch items-center rounded-sm px-3 text-sm font-medium text-text-muted transition-colors hover:bg-background hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={tel}
            className="inline-flex min-h-touch items-center justify-center gap-2 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:px-5"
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
          <a
            href={tel}
            className={cx(
              'mt-4 inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-sm',
              'bg-accent px-5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover',
            )}
          >
            <Icon name="phone" className="h-4 w-4" />
            Appeler — {identity.phoneDisplay}
          </a>
        </div>
      ) : null}
    </header>
  );
}
