import { Link } from 'react-router-dom';
import { footerMention, identity, legalPages } from '../../content/site';
import { buildGenericWhatsAppLink, buildTelLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';

const LEGAL_LINKS = [
  { to: legalPages.mentionsLegales.path, label: 'Mentions légales' },
  { to: legalPages.confidentialite.path, label: 'Politique de confidentialité' },
  { to: legalPages.cgv.path, label: 'Conditions générales de vente' },
];

const MICRO_LABEL = 'text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted';

/** Pied de page : identité, navigation légale, contact. */
export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          <div>
            <Link
              to="/"
              className="inline-flex min-h-touch items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Logo showTagline />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-text-muted">{identity.address}</p>
            <ul className="mt-4 space-y-1 text-sm text-text-muted">
              {identity.hours.map((slot) => (
                <li key={slot.days} className="flex flex-wrap gap-x-2">
                  <span className="font-medium text-text">{slot.days} :</span>
                  <span className="tabular-nums">{slot.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={MICRO_LABEL}>Informations légales</h2>
            <ul className="mt-3 flex flex-col">
              {LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex min-h-touch items-center text-sm text-text-muted underline decoration-border-strong/60 underline-offset-4 transition-colors hover:text-accent-muted hover:decoration-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={MICRO_LABEL}>Nous contacter</h2>
            <ul className="mt-3 flex flex-col text-sm">
              <li>
                <a
                  href={buildTelLink()}
                  className="inline-flex min-h-touch items-center gap-2 text-text transition-colors hover:text-accent-muted"
                >
                  <Icon name="phone" className="h-4 w-4 text-accent-muted" />
                  {identity.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={buildGenericWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-touch items-center gap-2 text-text transition-colors hover:text-accent-muted"
                >
                  <Icon name="whatsapp" className="h-4 w-4 text-accent-muted" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${identity.email}`}
                  className="inline-flex min-h-touch items-center gap-2 text-text transition-colors hover:text-accent-muted"
                >
                  <Icon name="mail" className="h-4 w-4 text-accent-muted" />
                  {identity.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{footerMention}</p>
          <p>
            {identity.address.split(',')[0]} · {identity.city}
          </p>
        </div>
      </div>
    </footer>
  );
}
