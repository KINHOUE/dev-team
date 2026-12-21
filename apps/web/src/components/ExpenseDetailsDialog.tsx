import { useMemo, useState } from 'react';
import { Dialog, cx } from '@dev-team/design-system';
import type { Expense } from '../types';
import { formatMoney, monthLabel } from '../lib/money';
import { seriesColor } from '../lib/chartColors';
import CategoryIcon from './CategoryIcon';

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

function expenseDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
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

  const monthTotal = groups.reduce((sum, group) => sum + group.totalCents, 0);
  const activeGroup = selected === null ? null : groups.find((g) => g.key === selected) ?? null;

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
      {activeGroup ? (
        <>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="mb-2 inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm font-semibold text-text transition-colors hover:border-border-strong hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            ‹ Toutes les catégories
          </button>
          <ul className="flex flex-col gap-2">
            {activeGroup.expenses.map((expense) => (
              <li
                key={expense.id}
                className="flex flex-col gap-1 rounded-lg border border-border bg-surface-raised px-3 py-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-text-muted">{expenseDate(expense.date)}</span>
                  <span className="text-sm font-semibold tabular-nums">
                    −{formatMoney(expense.amountCents, currency)}
                  </span>
                </div>
                <span
                  className={cx(
                    'text-sm',
                    expense.note?.trim() ? 'text-text' : 'italic text-text-muted',
                  )}
                >
                  {expense.note?.trim() ? expense.note : 'Aucune note'}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : groups.length === 0 ? (
        <p className="py-10 text-center text-sm text-text-muted">
          Aucune dépense enregistrée pour ce mois.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {groups.map((group) => (
            <li key={group.key}>
              <button
                type="button"
                onClick={() => setSelected(group.key)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-raised"
                  style={{ color: group.color }}
                >
                  <CategoryIcon icon={group.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{group.name}</span>
                  <span className="block text-xs text-text-muted">
                    {group.expenses.length} dépense{group.expenses.length > 1 ? 's' : ''}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatMoney(group.totalCents, currency)}
                </span>
                <span aria-hidden="true" className="shrink-0 text-text-muted">
                  ›
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
