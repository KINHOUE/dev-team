import { useState } from 'react';
import { cx } from '@dev-team/design-system';
import { categories, type Product } from '../../content/site';
import { stockSummary } from '../../lib/catalog';
import { formatFCFA } from '../../lib/format';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { ProductImage } from '../ui/ProductImage';

interface ProductCardProps {
  product: Product;
  /** Position dans le catalogue (numéro éditorial affiché). */
  index: number;
}

/** Carte produit sombre : visuel avec halo, pastille de statut, pointures en puces, CTA WhatsApp. */
export function ProductCard({ product, index }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const categoryLabel = categories.find((category) => category.id === product.category)?.label ?? product.category;
  const fullyOutOfStock = product.sizes.every((size) => !size.inStock);
  const stock = stockSummary(product);
  const whatsappHref = selectedSize !== null ? buildWhatsAppLink(product, selectedSize) : undefined;

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface transition-colors hover:border-accent/50"
      data-product-id={product.id}
    >
      <div className="relative h-56 overflow-hidden border-b border-border bg-surface-raised">
        <ProductImage
          product={product}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-black/30"
        />
        <span
          aria-hidden="true"
          className="absolute left-3 top-2.5 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-xs font-semibold tracking-[0.1em] text-white/90 backdrop-blur"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        {product.badge ? (
          <span
            className={cx(
              'absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] backdrop-blur',
              product.badge === 'Nouveauté'
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-danger/60 bg-danger/25 text-danger',
            )}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
            {product.badge}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-muted">{categoryLabel}</p>
          <h3 className="mt-1 font-serif text-xl font-bold leading-snug tracking-[-0.01em] text-text">{product.name}</h3>
          <p className="mt-1.5 flex items-center gap-2 text-[13px] text-text-muted">
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-border-strong/70"
              style={{ backgroundColor: product.colorHex }}
            />
            {product.colorName}
          </p>
        </div>

        <p className="font-sans text-2xl font-extrabold tracking-[-0.02em] text-text tabular-nums">
          {formatFCFA(product.priceFCFA)}
        </p>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p id={`sizes-label-${product.id}`} className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
              Pointures
            </p>
            {stock.label ? (
              <p
                className={cx(
                  'text-[11px] font-medium tabular-nums',
                  stock.available < stock.total ? 'text-accent-muted' : 'text-text-muted',
                )}
              >
                {stock.label}
              </p>
            ) : null}
          </div>
          <div role="group" aria-labelledby={`sizes-label-${product.id}`} className="mt-2 flex flex-wrap gap-1.5">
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
                    'inline-flex min-h-touch min-w-touch items-center justify-center rounded-lg border px-2 text-[13px] font-semibold tabular-nums transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                    !inStock || fullyOutOfStock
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

        <div className="mt-auto pt-1">
          {fullyOutOfStock ? (
            <p className="flex min-h-touch items-center justify-center rounded-lg border border-dashed border-border-strong/50 bg-background px-4 text-center text-sm font-medium text-text-muted">
              Réassort prochainement
            </p>
          ) : whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid={`whatsapp-${product.id}`}
              className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-12px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Icon name="whatsapp" className="h-4 w-4" />
              Commander sur WhatsApp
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
      </div>
    </article>
  );
}
