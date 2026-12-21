import { useState } from 'react';
import { currencySymbol, formatCompact, formatMoney, monthLabel, monthShortLabel } from '../../lib/money';
import CategoryIcon from '../CategoryIcon';
import AmountCurve, { Sparkline } from './AmountCurve';

export interface CategoryCurve {
  name: string;
  icon: string;
  color: string;
  /** Montant dépensé (centimes) pour chaque mois, dans l'ordre de `months`. */
  values: number[];
  totalCents: number;
}

interface CategoryCurvesProps {
  /** Mois « AAAA-MM », du plus ancien au plus récent. */
  months: string[];
  categories: CategoryCurve[];
  currency: string;
}

/**
 * Dépenses par catégorie en courbes : une mini-courbe par catégorie ; le clic
 * ouvre la grande courbe de la catégorie avec le montant de chaque mois.
 */
export default function CategoryCurves({ months, categories, currency }: CategoryCurvesProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const active = categories.find((category) => category.name === selected);

  if (!active) {
    return (
      <ul className="flex flex-col gap-1" aria-label="Dépenses par catégorie">
        {categories.map((category) => (
          <li key={category.name}>
            <button
              type="button"
              onClick={() => setSelected(category.name)}
              aria-label={`Voir la courbe de ${category.name}, total ${formatMoney(category.totalCents, currency)}`}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-raised"
                style={{ color: category.color }}
              >
                <CategoryIcon icon={category.icon} className="h-4 w-4" />
              </span>
              {/* Mobile : nom et montant au-dessus de la courbe ; bureau : tout sur une ligne. */}
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[11rem_minmax(0,1fr)_8rem]">
                <span className="break-words text-sm leading-tight">{category.name}</span>
                <span className="text-right text-sm font-semibold tabular-nums sm:order-last">
                  {formatMoney(category.totalCents, currency)}
                </span>
                <span className="col-span-2 sm:col-span-1">
                  <Sparkline values={category.values} color={category.color} />
                </span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-text-muted">
                ›
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const symbol = currencySymbol(currency);
  const withoutSymbol = (text: string) => text.replace(symbol, '').trim().replace(/\s/g, '\u00a0');

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => setSelected(null)}
        className="self-start rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        ‹ Toutes les catégories
      </button>
      <div className="flex items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-raised"
          style={{ color: active.color }}
        >
          <CategoryIcon icon={active.icon} className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{active.name}</span>
          <span className="block text-xs text-text-muted">Total sur 6 mois</span>
        </span>
        <span className="shrink-0 text-lg font-semibold tabular-nums">
          {formatMoney(active.totalCents, currency)}
        </span>
      </div>
      <AmountCurve
        labels={months.map(monthShortLabel)}
        values={active.values}
        color={active.color}
        formatPoint={(value) => withoutSymbol(formatMoney(value, currency))}
        formatPointShort={(value) => withoutSymbol(formatCompact(value, currency))}
        ariaLabel={`Dépenses ${active.name} par mois, en ${symbol}`}
      />
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {months.map((month, i) => (
          <div key={month} className="rounded-lg bg-surface-raised px-3 py-2">
            <dt className="text-xs capitalize text-text-muted">{monthLabel(month)}</dt>
            <dd className="text-sm font-semibold tabular-nums">
              {formatMoney(active.values[i], currency)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
