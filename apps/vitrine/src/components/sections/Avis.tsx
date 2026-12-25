import { testimonials } from '../../content/site';
import { Rating } from '../ui/Rating';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Témoignages clients : carte KPI de note moyenne + 6 cartes à avatar. */
export function Avis() {
  const average = testimonials.reduce((total, item) => total + item.rating, 0) / testimonials.length;
  const averageLabel = average.toFixed(1).replace('.', ',');

  return (
    <section id="avis" aria-labelledby="avis-title" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id="avis-title" eyebrow="Témoignages" title="Ils nous font confiance" />

          <div className="inline-flex w-fit items-center gap-4 rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface px-4 py-3 sm:mb-1">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Note moyenne</p>
              <p className="mt-1 flex items-baseline gap-1.5">
                <span className="font-sans text-2xl font-extrabold leading-none tracking-[-0.02em] text-text tabular-nums">
                  {averageLabel}
                </span>
                <span className="text-xs text-text-muted">/ 5</span>
              </p>
            </div>
            <div className="border-l border-border pl-4">
              <Rating value={Math.round(average)} size="md" />
              <p className="mt-1 text-xs text-text-muted">{testimonials.length} avis clients</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, position) => (
            <Reveal key={item.name} className="h-full" delay={(position % 3) * 70}>
              <figure
                className="flex h-full flex-col rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface p-5 transition-colors hover:border-border-strong/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-sm font-bold text-accent-muted"
                    >
                      {initials(item.name)}
                    </span>
                    <figcaption>
                      <span className="block text-sm font-semibold text-text">{item.name}</span>
                      <span className="block text-xs text-text-muted">{item.location}</span>
                    </figcaption>
                  </div>
                  <Rating value={item.rating} />
                </div>

                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-text">« {item.text} »</blockquote>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-text-muted">
                  <span>
                    Achat : <span className="font-medium text-text">{item.product}</span>
                  </span>
                  <time>{item.date}</time>
                </div>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
