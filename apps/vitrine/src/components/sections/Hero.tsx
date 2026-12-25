import { identity, products } from '../../content/site';
import { formatFCFA } from '../../lib/format';
import { buildGenericWhatsAppLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { ProductIllustration } from '../ui/ProductIllustration';

/** Carte KPI façon Cockpit : micro-libellé, valeur en gras, sous-titre. */
function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface px-3 py-3.5 sm:px-4 sm:py-4">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">{label}</dt>
      <dd className="mt-1.5 whitespace-nowrap font-sans text-[21px] font-extrabold leading-none tracking-[-0.02em] text-text tabular-nums sm:text-[26px]">
        {value}
      </dd>
      <dd className="mt-1.5 text-[11px] leading-snug text-text-muted">{sub}</dd>
    </div>
  );
}

/** Hero : pastilles de lieu, baseline, deux CTA, trois chiffres clés, produit phare mis en scène. */
export function Hero() {
  const featured = products.find((product) => product.id === 'baskets-angre') ?? products[0];

  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="order-2 lg:order-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-muted" />
              {identity.city} · Cocody
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">
              Angré 8e Tranche
            </span>
          </div>

          <h1
            id="hero-title"
            className="mt-6 font-serif text-4xl font-bold leading-[1.03] tracking-[-0.02em] text-text sm:text-5xl lg:text-6xl"
          >
            Le pas juste,{' '}
            <em className="not-italic text-accent-muted sm:block">pour toute la famille.</em>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-muted">
            Chaussures homme, femme et enfant, du 24 au 46. Essayez en boutique à Cocody ou commandez sur
            WhatsApp.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#collection"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-6 text-base font-semibold text-accent-contrast shadow-[0_10px_30px_-12px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Voir la collection
              <Icon name="arrow-right" className="h-5 w-5" />
            </a>
            <a
              href={buildGenericWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-lg border border-border-strong/70 bg-surface-raised px-6 text-base font-semibold text-text transition-colors hover:border-accent-muted hover:text-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon name="whatsapp" className="h-5 w-5 text-accent-muted" />
              Commander sur WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            <Kpi label="Modèles" value={String(products.length)} sub="Homme, femme, enfant" />
            <Kpi label="Pointures" value="24–46" sub="Du plus petit au plus grand" />
            <Kpi label="Univers" value="3" sub="Essayage en boutique" />
          </dl>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-surface-raised to-surface shadow-lg">
            {/* Filet dégradé accent → saumon → bleu ciel (signature Cockpit). */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 z-10 h-[3px] bg-gradient-to-r from-accent via-accent-muted to-info"
            />
            {/* Halo accent derrière le produit. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(420px 260px at 70% 25%, rgb(var(--ds-accent) / 0.30), transparent 70%)',
              }}
            />

            <div className="relative flex h-[340px] items-center justify-center px-6 pb-4 pt-8 sm:h-[420px] lg:h-[480px]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden font-serif text-[150px] font-bold leading-none tracking-[-0.04em] text-text/[0.04] sm:text-[210px]"
              >
                Soleya
              </span>
              <div className="relative flex h-[82%] w-[88%] items-center justify-center">
                <ProductIllustration product={featured} className="block h-full w-full" />
              </div>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/60 px-4 py-3 backdrop-blur sm:px-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-muted">Pièce phare</p>
                <p className="mt-0.5 font-serif text-lg font-bold leading-tight text-text">{featured.name}</p>
                <p className="text-xs text-text-muted">
                  {featured.colorName} · {formatFCFA(featured.priceFCFA)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted">
                <Icon name="pin" className="h-3.5 w-3.5 text-accent-muted" />
                Essayage à Cocody
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
