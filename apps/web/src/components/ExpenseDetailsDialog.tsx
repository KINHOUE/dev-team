import { useEffect, useMemo, useRef, useState } from 'react';
import { cx } from '@dev-team/design-system';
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
 * Niveau 1 : la liste des catégories (nombre de dépenses + total).
 * Niveau 2 : les dépenses d'une catégorie (date, note, montant).
 */
export default function ExpenseDetailsDialog({
  expenses,
  month,
  currency,
  onClose,
}: ExpenseDetailsDialogProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Échap ferme (d'abord le détail d'une catégorie, puis la fenêtre).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSelected((current) => {
        if (current !== null) return null;
        onClose();
        return null;
      });
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Pas de défilement de la page derrière la fenêtre.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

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
    const list = [...totals.values()].sort((a, b) => b.totalCents - a.totalCents);
    return list.map((group, index) => ({
      ...group,
      color: seriesColor(index),
      expenses: group.expenses
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    }));
  }, [expenses]);

  const monthTotal = groups.reduce((sum, group) => sum + group.totalCents, 0);
  const activeGroup = selected === null ? null : groups.find((g) => g.key === selected) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-details-title"
        tabIndex={-1}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-xl outline-none sm:rounded-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="expense-details-title" className="text-base font-semibold">
              {activeGroup ? activeGroup.name : 'Détail des dépenses'}
            </h2>
            <p className="text-xs text-text-muted">
              {monthLabel(month)} ·{' '}
              {activeGroup
                ? `${activeGroup.expenses.length} dépense${activeGroup.expenses.length > 1 ? 's' : ''} · ${formatMoney(activeGroup.totalCents, currency)}`
                : `${expenses.length} dépense${expenses.length > 1 ? 's' : ''} · ${formatMoney(monthTotal, currency)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="shrink-0 rounded-md border border-border px-2.5 py-1 text-sm text-text-muted transition-colors hover:text-text"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          {activeGroup ? (
            <>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mb-2 rounded px-2 py-1 text-xs font-medium text-text-muted transition-colors hover:text-text"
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
                        expense.note ? 'text-text' : 'text-text-muted italic',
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
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-raised"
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
        </div>
      </div>
    </div>
  );
}
