import { testimonials } from '../../content/site';
import { Rating } from '../ui/Rating';
import { SectionHeading } from '../ui/SectionHeading';

function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** Témoignages clients : 6 cartes avec note en étoiles. */
export function Avis() {
  const average = testimonials.reduce((total, item) => total + item.rating, 0) / testimonials.length;
  const averageLabel = average.toFixed(1).replace('.', ',');

  return (
    <section id="avis" aria-labelledby="avis-title" className="scroll-mt-24 bg-background py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading id="avis-title" eyebrow="Témoignages" title="Ils nous font confiance" />
          <div className="flex items-center gap-3 sm:pb-1">
            <Rating value={Math.round(average)} size="md" />
            <p className="text-sm text-text-muted">
              <span className="font-serif text-2xl font-bold text-text">{averageLabel}</span> / 5 ·{' '}
              {testimonials.length} avis clients
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="flex h-full flex-col rounded-sm border border-border bg-surface p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-accent-soft font-serif text-base font-bold text-accent-muted"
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
          ))}
        </div>
      </div>
    </section>
  );
}
