import { useState } from 'react';
import { cx } from '@dev-team/design-system';
import { categories, type Product } from '../../content/site';
import { formatFCFA } from '../../lib/format';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { ProductIllustration } from '../ui/ProductIllustration';

interface ProductCardProps {
  product: Product;
  /** Position dans le catalogue (numéro éditorial affiché). */
  index: number;
}

/** Carte produit : illustration, infos, sélecteur de pointures, CTA WhatsApp. */
export function ProductCard({ product, index }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const categoryLabel = categories.find((category) => category.id === product.category)?.label ?? product.category;
  const fullyOutOfStock = product.sizes.every((size) => !size.inStock);
  const whatsappHref = selectedSize !== null ? buildWhatsAppLink(product, selectedSize) : undefined;

  return (
    <article
      className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface transition-colors hover:border-border-strong"
      data-product-id={product.id}
    >
      <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-border bg-background px-6 py-5">
        <span
          aria-hidden="true"
          className="absolute left-3 top-2 font-serif text-4xl font-bold leading-none text-border select-none"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        {product.badge ? (
          <span
            className={cx(
              'absolute right-3 top-3 z-10 inline-flex items-center rounded-sm px-2.5 py-1 text-xs font-semibold uppercase tracking-wider',
              product.badge === 'Nouveauté'
                ? 'bg-accent text-accent-contrast'
                : 'bg-danger-soft text-danger',
            )}
          >
            {product.badge}
          </span>
        ) : null}
        <ProductIllustration product={product} className="block h-full w-full max-w-[270px]" />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">{categoryLabel}</p>
          <h3 className="mt-1 font-serif text-xl font-bold leading-snug tracking-[-0.01em] text-text">{product.name}</h3>
          <p className="mt-2 flex items-center gap-2 text-sm text-text-muted">
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border border-border-strong"
              style={{ backgroundColor: product.colorHex }}
            />
            {product.colorName}
          </p>
        </div>

        <p className="text-lg font-semibold text-text">{formatFCFA(product.priceFCFA)}</p>

        <div>
          <p id={`sizes-label-${product.id}`} className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
            Pointures
          </p>
          <div
            role="group"
            aria-labelledby={`sizes-label-${product.id}`}
            className="mt-2 flex flex-wrap gap-2"
          >
            {product.sizes.map(({ size, inStock }) => {
              const selected = selectedSize === size && inStock;
              return (
                <button
                  key={size}
                  type="button"
                  disabled={!inStock || fullyOutOfStock}
                  aria-pressed={selected}
                  aria-label={inStock ? `Pointure ${size}` : `Pointure ${size} — en rupture`}
                  title={inStock ? `Pointure ${size}` : `Pointure ${size} — rupture`}
                  onClick={() => setSelectedSize(size)}
                  className={cx(
                    'inline-flex min-h-touch min-w-touch items-center justify-center rounded-sm border px-2 text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    !inStock || fullyOutOfStock
                      ? 'cursor-not-allowed border-border bg-surface text-text-muted line-through opacity-70'
                      : selected
                        ? 'border-accent bg-accent text-accent-contrast'
                        : 'border-border-strong bg-surface text-text hover:border-accent hover:text-accent-muted',
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-1">
          {fullyOutOfStock ? (
            <p className="flex min-h-touch items-center justify-center rounded-sm border border-border bg-background px-4 text-center text-sm font-medium text-text-muted">
              Réassort prochainement
            </p>
          ) : whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`whatsapp-${product.id}`}
              className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-sm bg-accent px-4 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Icon name="whatsapp" className="h-4 w-4" />
              Commander sur WhatsApp
            </a>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="inline-flex min-h-touch w-full cursor-not-allowed items-center justify-center rounded-sm border border-border bg-background px-4 text-sm font-medium text-text-muted disabled:pointer-events-none"
              >
                Choisissez une pointure
              </button>
              <p className="mt-2 text-center text-xs text-text-muted">
                Sélectionnez votre pointure pour ouvrir WhatsApp avec le message pré-rempli.
              </p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
