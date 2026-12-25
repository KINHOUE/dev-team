import { useMemo, useState } from 'react';
import { cx } from '@dev-team/design-system';
import { categories, type CategoryId } from '../../content/site';
import { useCatalog } from '../../catalog/CatalogProvider';
import { countProducts, filterProducts } from '../../lib/catalog';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { ProductCard } from './ProductCard';

type Filter = 'tous' | CategoryId;

/** Collection : filtres en pills numérotées et grille de cartes produit (catalogue lu depuis l'API gérant). */
export function Collection() {
  const { products } = useCatalog();
  const [filter, setFilter] = useState<Filter>('tous');

  const filters = useMemo(
    () => [
      { id: 'tous' as Filter, label: 'Tous', count: countProducts(products, 'tous') },
      ...categories.map((category) => ({
        id: category.id as Filter,
        label: category.label,
        count: countProducts(products, category.id),
      })),
    ],
    [products],
  );

  const visibleProducts = useMemo(() => filterProducts(products, filter), [products, filter]);

  return (
    <section id="collection" aria-labelledby="collection-title" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="collection-title"
            eyebrow="Catalogue"
            title="Notre collection"
            description="Du 24 au 46 pour homme, femme et enfant. Choisissez un modèle, votre pointure, et commandez sur WhatsApp."
          />
          <p
            aria-live="polite"
            className="inline-flex items-center gap-2 self-start rounded-full border border-accent/30 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent-muted lg:mb-1 lg:self-end"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-muted" />
            {filter === 'tous'
              ? `${visibleProducts.length} modèles`
              : `${visibleProducts.length} modèle${visibleProducts.length > 1 ? 's' : ''} sur ${products.length}`}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filtrer la collection par catégorie"
          className="mt-8 flex flex-wrap gap-2"
        >
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                aria-label={`${item.label} — ${item.count} modèle${item.count > 1 ? 's' : ''}`}
                data-filter={item.id}
                onClick={() => setFilter(item.id)}
                className={cx(
                  'inline-flex min-h-touch items-center justify-center gap-1.5 rounded-full border px-5 text-[13px] font-semibold transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  active
                    ? 'border-accent bg-accent text-accent-contrast shadow-[0_8px_24px_-10px] shadow-accent'
                    : 'border-border bg-surface/80 text-text-muted hover:border-border-strong hover:bg-surface-raised hover:text-text',
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cx(
                    'rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums',
                    active ? 'bg-accent-contrast/20 text-accent-contrast' : 'bg-background text-text-muted',
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {visibleProducts.length === 0 ? (
          <p className="mt-10 rounded-xl border border-border bg-surface px-4 py-6 text-center text-sm text-text-muted">
            Aucun article dans cette catégorie pour le moment.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="product-grid">
            {visibleProducts.map((product, position) => (
              <Reveal key={product.id} className="h-full" delay={(position % 3) * 70}>
                <ProductCard product={product} index={products.indexOf(product)} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
