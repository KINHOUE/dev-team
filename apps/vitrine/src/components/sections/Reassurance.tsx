import { reassurance, type ReassuranceItem } from '../../content/site';
import { Icon, type IconName } from '../ui/Icon';

const ICONS: Record<ReassuranceItem['icon'], IconName> = {
  sizes: 'ruler',
  shop: 'shop',
  exchange: 'exchange',
  advice: 'chat',
};

/** Bandeau de réassurance : 4 points forts sous le hero. */
export function Reassurance() {
  return (
    <section aria-label="Nos engagements" className="border-y border-border bg-accent-soft">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 px-4 py-7 sm:px-6 lg:grid-cols-4 lg:gap-x-8">
        {reassurance.map((item) => (
          <li key={item.title} className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-accent-muted/25 bg-surface text-accent-muted">
              <Icon name={ICONS[item.icon]} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-snug text-text">{item.title}</span>
              <span className="mt-0.5 block text-sm leading-snug text-text-muted">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
