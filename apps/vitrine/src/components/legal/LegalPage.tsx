import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { identity, type LegalPageContent } from '../../content/site';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import { Icon } from '../ui/Icon';

/** Rend un texte avec balisage léger **gras**. */
function RichText({ text }: { text: string }): ReactNode {
  const parts = text.split('**');
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-semibold text-text">
        {part}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

const BACK_BUTTON =
  'inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-12px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';

/** Gabarit commun des 3 pages légales : titre, sommaire, contenu, bouton retour. */
export function LegalPage({ content }: { content: LegalPageContent }) {
  useEffect(() => {
    document.title = `${content.title} — ${identity.brand}`;
  }, [content.title]);

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-text">
      <Header />

      <main id="contenu" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
          <Link to="/" className={BACK_BUTTON} data-testid="back-to-home">
            <Icon name="arrow-left" className="h-4 w-4" />
            Retour à l’accueil
          </Link>

          <p className="mt-8 flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            Informations légales
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-text sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-3 text-sm text-text-muted">Dernière mise à jour : {content.updated}</p>

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-xl border border-accent/35 bg-accent-soft p-4 text-sm leading-relaxed text-text"
          >
            <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-accent-muted" />
            <p>
              <strong className="font-semibold">À noter :</strong> {content.notice}
            </p>
          </div>

          <nav aria-label="Sommaire" className="mt-8 rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface p-5 sm:p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">Sommaire</h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm marker:text-text-muted">
              {content.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-touch items-center text-text underline decoration-border-strong/60 underline-offset-4 transition-colors hover:text-accent-muted hover:decoration-accent-muted"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-10 space-y-10">
            {content.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <h2 className="font-serif text-2xl font-bold tracking-[-0.01em] text-text">{section.title}</h2>
                <div className="mt-3 space-y-3 text-base leading-relaxed text-text">
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index}>
                      <RichText text={paragraph} />
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 border-t border-border pt-6">
            <Link to="/" className={BACK_BUTTON}>
              <Icon name="arrow-left" className="h-4 w-4" />
              Retour à l’accueil
            </Link>
            <p className="mt-4 text-sm text-text-muted">
              Une question sur cette page ? Écrivez-nous à{' '}
              <a
                href={`mailto:${identity.email}`}
                className="font-medium text-text underline decoration-border-strong/60 underline-offset-4 hover:text-accent-muted"
              >
                {identity.email}
              </a>
              .
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
