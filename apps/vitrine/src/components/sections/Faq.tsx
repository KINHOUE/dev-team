import { useState } from 'react';
import { cx } from '@dev-team/design-system';
import { faq } from '../../content/site';
import { buildGenericWhatsAppLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { SectionHeading } from '../ui/SectionHeading';

/** FAQ en accordéon (un seul panneau ouvert à la fois). */
export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 border-y border-border bg-surface py-16 sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionHeading
            id="faq-title"
            eyebrow="Bon à savoir"
            title="Questions fréquentes"
            description="Commande, pointures, échange, livraison : l’essentiel avant de passer en boutique ou sur WhatsApp."
          />
          <a
            href={buildGenericWhatsAppLink('Bonjour Soleya 👋, j’ai une question sur vos chaussures.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-touch items-center gap-2 rounded-sm border border-border-strong bg-surface px-5 text-sm font-semibold text-text transition-colors hover:border-text hover:bg-background"
          >
            <Icon name="whatsapp" className="h-5 w-5 text-accent" />
            Poser une autre question
          </a>
        </div>

        <ul className="border-t border-border">
          {faq.map((item, index) => {
            const open = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            return (
              <li key={item.question} className="border-b border-border">
                <h3>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex min-h-touch w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="text-base font-semibold text-text sm:text-lg">{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={cx(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border-strong text-text-muted',
                        open && 'border-accent bg-accent-soft text-accent-muted',
                      )}
                    >
                      <Icon
                        name="chevron-down"
                        className={cx('h-4 w-4 transition-transform', open && 'rotate-180')}
                      />
                    </span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open}>
                  <p className="max-w-prose pb-6 pr-10 text-sm leading-relaxed text-text-muted">{item.answer}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
