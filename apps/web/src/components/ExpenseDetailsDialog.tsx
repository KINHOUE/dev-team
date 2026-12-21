import { useMemo, useState } from 'react';
import { Dialog } from '@dev-team/design-system';
import type { Expense } from '../types';
import { formatMoney, monthLabel } from '../lib/money';
import { seriesColor } from '../lib/chartColors';
import LineChart from './charts/LineChart';

interface ExpenseDetailsDialogProps {
  expenses: Expense[];
  month: string;
  currency: string;
  onClose: () => void;
}

interface CategoryGroup {
  key: string;
  name: string;
  icon: string;
  color: string;
  expenses: Expense[];
  totalCents: number;
}

/** Jour du mois (1-31) pour une date ISO ; 0 si indéchiffrable. */
function dayOfMonth(iso: string): number {
  const part = iso.slice(0, 10);
  const d = new Date(`${part}T00:00:00`);
  return Number.isNaN(d.getTime()) ? 0 : d.getDate();
}

function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y || 2024, (m || 1), 0)).getUTCDate();
  return Number.isFinite(d) && d > 0 ? d : 30;
}

/**
 * Détail des dépenses du mois, groupées par catégorie.
 * S'appuie sur le <Dialog> du design system : focus piégé, Échap, fond cliquable,
 * défilement verrouillé et focus restitué sont gérés par le composant.
 */
export default function ExpenseDetailsDialog({
  expenses,
  month,
  currency,
  onClose,
}: ExpenseDetailsDialogProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const groups = useMemo<CategoryGroup[]>(() => {
    const totals = new Map<string, CategoryGroup>();
    for (const expense of expenses) {
      const key = expense.categoryId ?? '__none__';
      const existing = totals.get(key);
      if (existing) {
        existing.expenses.push(expense);
        existing.totalCents += expense.amountCents;
      } else {
        totals.set(key, {
          key,
          name: expense.category?.name ?? 'Sans catégorie',
          icon: expense.category?.icon ?? 'tag',
          color: '',
          expenses: [expense],
          totalCents: expense.amountCents,
        });
      }
    }
    return [...totals.values()]
      .sort((a, b) => b.totalCents - a.totalCents)
      .map((group, index) => ({
        ...group,
        color: seriesColor(index),
        expenses: group.expenses
          .slice()
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      }));
  }, [expenses]);

  const days = daysInMonth(month);
  const labels = Array.from({ length: days }, (_, i) => String(i + 1));

  const series = useMemo(
    () =>
      groups.map((group) => ({
        name: group.name,
        color: group.color,
        values: Array.from({ length: days }, (_, d) =>
          group.expenses
            .filter((e) => dayOfMonth(e.date) === d + 1)
            .reduce((sum, e) => sum + e.amountCents, 0),
        ),
      })),
    [groups, days],
  );

  const activeGroup = selected === null ? null : groups.find((g) => g.key === selected) ?? null;
  const activeSeries = activeGroup ? series.find((s) => s.name === activeGroup.name) ?? null : null;

  const monthTotal = groups.reduce((sum, group) => sum + group.totalCents, 0);

  const summary = activeGroup
    ? `${monthLabel(month)} · ${activeGroup.expenses.length} dépense${activeGroup.expenses.length > 1 ? 's' : ''} · ${formatMoney(activeGroup.totalCents, currency)}`
    : `${monthLabel(month)} · ${expenses.length} dépense${expenses.length > 1 ? 's' : ''} · ${formatMoney(monthTotal, currency)}`;

  return (
    <Dialog
      open
      onClose={onClose}
      title={activeGroup ? activeGroup.name : 'Détail des dépenses'}
      description={summary}
      size="lg"
    >
      {activeGroup && activeSeries ? (
        <>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="mb-2 rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            ‹ Toutes les catégories
          </button>
          <LineChart
            labels={labels}
            series={[activeSeries]}
            formatValue={(value) => formatMoney(value, currency)}
            height={220}
            ariaLabel={`Courbe quotidienne des dépenses de ${activeGroup.name}`}
          />
          <p className="mt-2 text-xs text-text-muted">
            {activeGroup.expenses.length} dépense{activeGroup.expenses.length > 1 ? 's' : ''} ·{' '}
            {formatMoney(activeGroup.totalCents, currency)} sur {monthLabel(month)}
          </p>
        </>
      ) : groups.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">
          Aucune dépense enregistrée pour ce mois.
        </p>
      ) : (
        <>
          <LineChart
            labels={labels}
            series={series}
            formatValue={(value) => formatMoney(value, currency)}
            height={220}
            ariaLabel={`Courbe des dépenses par catégorie sur ${monthLabel(month)}`}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {groups.map((group) => (
              <button
                key={group.key}
                type="button"
                onClick={() => setSelected(group.key)}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-1 text-xs transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: group.color }} />
                <span className="font-medium text-text">{group.name}</span>
                <span className="text-text-muted">{formatMoney(group.totalCents, currency)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  );
}
