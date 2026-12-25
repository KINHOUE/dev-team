import { reassurance, type ReassuranceItem } from '../../content/site';
import { Icon, type IconName } from '../ui/Icon';

const ICONS: Record<ReassuranceItem['icon'], IconName> = {
  sizes: 'ruler',
  shop: 'shop',
  exchange: 'exchange',
  advice: 'chat',
};

/** Bandeau de réassurance : 4 cartes à tuile d'icône teintée sous le hero. */
export function Reassurance() {
  return (
    <section aria-label="Nos engagements" className="border-y border-border bg-surface/50">
      <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {reassurance.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-3 rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface px-4 py-3.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-accent-muted">
              <Icon name={ICONS[item.icon]} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-snug text-text">{item.title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-text-muted">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
