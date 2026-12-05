import { useRef } from 'react';
import { cx } from '../utils';

export interface TabItem {
  id: string;
  label: string;
  /** Compteur optionnel affiché après le libellé. */
  badge?: number;
}

export interface TabsProps {
  items: TabItem[];
  active: string;
  onChange: (id: string) => void;
  /** Libellé du groupe pour les lecteurs d'écran. */
  ariaLabel?: string;
  className?: string;
}

/** Barre d'onglets accessible : rôle tablist, flèches gauche/droite. */
export function Tabs({ items, active, onChange, ariaLabel = 'Sections', className }: TabsProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const move = (direction: 1 | -1) => {
    const index = items.findIndex((item) => item.id === active);
    if (index === -1) return;
    const next = items[(index + direction + items.length) % items.length];
    onChange(next.id);
    const button = listRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`);
    button?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cx('flex flex-wrap items-center gap-1 rounded-md border border-border p-0.5', className)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          move(1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            data-tab={item.id}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors',
              'outline-none focus-visible:ring-2 focus-visible:ring-accent',
              selected ? 'bg-accent text-accent-contrast' : 'text-text-muted hover:text-text',
            )}
          >
            {item.label}
            {typeof item.badge === 'number' && (
              <span
                className={cx(
                  'rounded-full px-1.5 text-[10px] tabular-nums',
                  selected ? 'bg-accent-contrast/20' : 'bg-surface-raised',
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
