import { identity, products } from '../../content/site';
import { formatFCFA } from '../../lib/format';
import { buildGenericWhatsAppLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { ProductIllustration } from '../ui/ProductIllustration';

/** Hero : baseline, promesse, deux CTA, produit phare illustré. */
export function Hero() {
  const featured = products.find((product) => product.id === 'baskets-angre') ?? products[0];

  return (
    <section aria-labelledby="hero-title" className="bg-background">
      <div className="mx-auto grid max-w-6xl flex-col gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="order-2 lg:order-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent-muted">
            <span>{identity.city}</span>
            <span aria-hidden="true">·</span>
            <span>Cocody</span>
            <span aria-hidden="true">·</span>
            <span>Angré 8e Tranche</span>
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-serif text-4xl font-bold leading-[1.05] tracking-[-0.01em] text-text sm:text-5xl lg:text-6xl"
          >
            Le pas juste,{' '}
            <em className="not-italic text-accent sm:block">pour toute la famille.</em>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-muted">
            Chaussures homme, femme et enfant, du 24 au 46. Essayez en boutique à Cocody ou commandez sur
            WhatsApp.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#collection"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-sm bg-accent px-6 text-base font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Voir la collection
              <Icon name="arrow-right" className="h-5 w-5" />
            </a>
            <a
              href={buildGenericWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface px-6 text-base font-semibold text-text transition-colors hover:border-text hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon name="whatsapp" className="h-5 w-5 text-accent" />
              Commander sur WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-muted">Modèles</dt>
              <dd className="mt-1 font-serif text-2xl font-bold text-text">{products.length}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-muted">Pointures</dt>
              <dd className="mt-1 font-serif text-2xl font-bold text-text">24–46</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-text-muted">Univers</dt>
              <dd className="mt-1 font-serif text-2xl font-bold text-text">3</dd>
            </div>
          </dl>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative flex h-[380px] items-center justify-center overflow-hidden border border-border bg-accent-soft sm:h-[460px] lg:h-[560px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden font-serif text-[170px] font-bold leading-none tracking-[-0.04em] text-accent/10 select-none sm:text-[220px]"
            >
              Soleya
            </span>
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 h-1.5 w-24 bg-accent sm:w-32"
            />

            <div className="relative flex h-[78%] w-[88%] items-center justify-center">
              <ProductIllustration product={featured} className="block h-full w-full" />
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
              <div className="border border-border bg-surface px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-muted">Pièce phare</p>
                <p className="mt-1 font-serif text-xl font-bold text-text">{featured.name}</p>
                <p className="mt-0.5 text-sm text-text-muted">
                  {featured.colorName} · {formatFCFA(featured.priceFCFA)}
                </p>
              </div>
              <span className="hidden items-center gap-1.5 border border-border bg-surface px-3 py-2 text-xs font-medium text-text-muted sm:inline-flex">
                <Icon name="pin" className="h-4 w-4 text-accent" />
                Essayage à Cocody
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
