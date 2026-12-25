import { useEffect, useState } from 'react';
import { buildGenericWhatsAppLink, buildTelLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';

/**
 * Barre d'actions mobile fixée en bas : « Appeler » + « WhatsApp ».
 * Apparaît après le hero et s'efface dès que le pied de page est visible,
 * pour ne jamais masquer les liens légaux. Masquée sur grand écran (md+).
 */
export function MobileCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let footerVisible = false;
    let frame = 0;

    const update = () => {
      frame = 0;
      setVisible(window.scrollY > 420 && !footerVisible);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const footer = document.querySelector('footer');
    let observer: IntersectionObserver | null = null;
    if (footer && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          footerVisible = entries.some((entry) => entry.isIntersecting);
          schedule();
        },
        { threshold: 0.02 },
      );
      observer.observe(footer);
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Contact rapide"
      data-testid="mobile-cta"
      className="mobile-cta fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-3 pt-2.5 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center gap-2">
        <a
          href={buildTelLink()}
          className="inline-flex min-h-touch flex-1 items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface-raised px-3 text-sm font-semibold text-text transition-colors hover:border-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Icon name="phone" className="h-4 w-4 text-accent-muted" />
          Appeler
        </a>
        <a
          href={buildGenericWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Commander sur WhatsApp"
          className="inline-flex min-h-touch flex-[1.5] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-3 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-10px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Icon name="whatsapp" className="h-5 w-5" />
          Commander
        </a>
      </div>
    </div>
  );
}
