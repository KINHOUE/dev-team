import { useEffect, useRef, useState } from 'react';
import { cx } from '@dev-team/design-system';
import { categories, reassuranceNote, type Product } from '../content/site';
import { stockSummary } from '../lib/catalog';
import { formatFCFA } from '../lib/format';
import { buildWhatsAppLink } from '../lib/whatsapp';
import { Icon } from '../components/ui/Icon';

interface WalkProductPanelProps {
  /** Produit cliqué dans le couloir ; null = panneau fermé. */
  product: Product | null;
  onClose: () => void;
}

/**
 * Fiche produit du walk-in : s'ouvre par la droite (desktop) ou par le bas
 * (mobile) quand on clique une paire dans le couloir. Même logique de commande
 * que les cartes de l'accueil : pointure obligatoire, puis lien WhatsApp
 * pré-rempli. Tant qu'aucune pointure n'est choisie, rien n'est envoyé.
 */
export function WalkProductPanel({ product, onClose }: WalkProductPanelProps) {
  const [shown, setShown] = useState<Product | null>(product);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = product !== null;

  // Garde le dernier produit affiché pendant l'animation de fermeture.
  useEffect(() => {
    if (product) setShown(product);
  }, [product]);

  useEffect(() => {
    setSelectedSize(null);
  }, [product?.id]);

  // Le bouton de fermeture n'existe qu'une fois `shown` renseigné (décalage
  // d'un rendu après l'ouverture) : on y place le focus dès qu'il est monté.
  useEffect(() => {
    if (product && shown) closeRef.current?.focus();
  }, [product, shown]);

  useEffect(() => {
    if (!open) return;
    // Pas de verrou de scroll : `overflow: hidden` sur <html> casserait le
    // stage sticky (la scène 3D sortirait du viewport). Le voile assombrit la
    // boutique pendant la lecture de la fiche, et le scroll reprend où il était.
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  const categoryLabel = shown
    ? (categories.find((category) => category.id === shown.category)?.label ?? shown.category)
    : '';
  const fullyOut = shown ? shown.sizes.every((size) => !size.inStock) : false;
  const stock = shown ? stockSummary(shown) : null;
  const whatsappHref = shown && selectedSize !== null ? buildWhatsAppLink(shown, selectedSize) : undefined;

  return (
    <div className={cx('fixed inset-0 z-50', open ? '' : 'pointer-events-none')} data-open={open ? 'true' : 'false'}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cx(
          'absolute inset-0 bg-background/75 transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={shown ? `Fiche produit : ${shown.name}` : 'Fiche produit'}
        aria-hidden={open ? undefined : true}
        className={cx(
          'absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col overflow-hidden rounded-t-2xl border-t border-border',
          'bg-gradient-to-b from-surface-raised to-surface shadow-[0_24px_60px_-20px] shadow-background',
          'transition-transform duration-500 ease-[cubic-bezier(.1,.85,.2,1)]',
          'sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[430px] sm:rounded-none sm:border-l sm:border-t-0',
          open ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-y-0 sm:translate-x-full',
        )}
      >
        {shown ? (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-muted">{categoryLabel}</p>
                <p className="mt-0.5 font-serif text-lg font-bold leading-tight text-text">{shown.name}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Fermer la fiche"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60 text-text-muted transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <img
                src={shown.image}
                alt={`${shown.name} — coloris ${shown.colorName}`}
                width={1200}
                height={800}
                className="aspect-[3/2] w-full rounded-xl border border-border object-cover"
              />

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <p className="font-sans text-2xl font-extrabold tracking-[-0.02em] text-text tabular-nums">
                  {formatFCFA(shown.priceFCFA)}
                </p>
                <p className="flex items-center gap-2 text-[13px] text-text-muted">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-border-strong/70"
                    style={{ backgroundColor: shown.colorHex }}
                  />
                  {shown.colorName}
                </p>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p id="wi-sizes-label" className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                    Pointures
                  </p>
                  {stock?.label ? (
                    <p className="text-[11px] font-medium tabular-nums text-text-muted">{stock.label}</p>
                  ) : null}
                </div>
                <div role="group" aria-labelledby="wi-sizes-label" className="mt-2 flex flex-wrap gap-1.5">
                  {shown.sizes.map(({ size, inStock }) => {
                    const selected = selectedSize === size && inStock;
                    const disabled = !inStock || fullyOut;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        aria-label={inStock ? `Pointure ${size}` : `Pointure ${size} — en rupture`}
                        onClick={() => setSelectedSize(size)}
                        className={cx(
                          'inline-flex min-h-touch min-w-touch items-center justify-center rounded-lg border px-2 text-[13px] font-semibold tabular-nums transition-colors',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                          disabled
                            ? 'cursor-not-allowed border-border bg-background text-text-muted/60 line-through'
                            : selected
                              ? 'border-accent bg-accent text-accent-contrast'
                              : 'border-border-strong/70 bg-surface-raised text-text hover:border-accent-muted hover:text-accent-muted',
                        )}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-4 text-[12px] leading-relaxed text-text-muted">{reassuranceNote}</p>
            </div>

            <div className="border-t border-border px-5 py-4">
              {fullyOut ? (
                <p className="flex min-h-touch items-center justify-center rounded-lg border border-dashed border-border-strong/50 bg-background px-4 text-center text-sm font-medium text-text-muted">
                  Réassort prochainement
                </p>
              ) : whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`walkin-whatsapp-${shown.id}`}
                  className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-12px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <Icon name="whatsapp" className="h-4 w-4" />
                  Commander sur WhatsApp — pointure {selectedSize}
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-touch w-full cursor-not-allowed items-center justify-center rounded-lg border border-border bg-background/60 px-4 text-sm font-medium text-text-muted disabled:pointer-events-none"
                  >
                    Choisissez une pointure
                  </button>
                  <p className="mt-2 text-center text-[11px] leading-snug text-text-muted">
                    Sélectionnez votre pointure pour ouvrir WhatsApp avec le message pré-rempli.
                  </p>
                </>
              )}
            </div>
          </>
        ) : null}
      </aside>
    </div>
  );
}
