import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import type { Expense } from '../types';
import { formatDate, formatMoney, monthLabel } from '../lib/money';
import { categoryEmoji } from '../lib/categoryEmoji';

interface ExpenseDetailsModalProps {
  visible: boolean;
  expenses: Expense[];
  month: string;
  currency: string;
  onClose: () => void;
}

interface CategoryGroup {
  key: string;
  name: string;
  icon: string;
  expenses: Expense[];
  totalCents: number;
}

/**
 * Détail des dépenses du mois groupées par catégorie.
 * Niveau 1 : les catégories (nombre de dépenses + total).
 * Niveau 2 : les dépenses de la catégorie choisie (date, note, montant).
 */
export function ExpenseDetailsModal({
  visible,
  expenses,
  month,
  currency,
  onClose,
}: ExpenseDetailsModalProps) {
  const { theme } = useTheme();
  const t = theme.colors;
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string | null>(null);

  // On revient toujours à la liste des catégories quand la fenêtre se rouvre.
  useEffect(() => {
    if (!visible) setSelected(null);
  }, [visible]);

  const groups = useMemo<CategoryGroup[]>(() => {
    const byCategory = new Map<string, CategoryGroup>();
    for (const expense of expenses) {
      const key = expense.categoryId ?? '__none__';
      const existing = byCategory.get(key);
      if (existing) {
        existing.expenses.push(expense);
        existing.totalCents += expense.amountCents;
      } else {
        byCategory.set(key, {
          key,
          name: expense.category?.name ?? 'Sans catégorie',
          icon: expense.category?.icon ?? 'tag',
          expenses: [expense],
          totalCents: expense.amountCents,
        });
      }
    }
    return [...byCategory.values()]
      .sort((a, b) => b.totalCents - a.totalCents)
      .map((group) => ({
        ...group,
        expenses: group.expenses
          .slice()
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      }));
  }, [expenses]);

  const monthTotal = groups.reduce((sum, group) => sum + group.totalCents, 0);
  const activeGroup = selected === null ? null : groups.find((g) => g.key === selected) ?? null;

  // Le bouton retour Android referme le détail avant la fenêtre.
  const handleRequestClose = () => {
    if (selected !== null) {
      setSelected(null);
      return;
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleRequestClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' }}>
        <Pressable
          accessibilityLabel="Fermer le détail des dépenses"
          onPress={handleRequestClose}
          style={{ flex: 1 }}
        />
        <View
          style={{
            maxHeight: '85%',
            backgroundColor: t.surface,
            borderTopLeftRadius: theme.radii.lg,
            borderTopRightRadius: theme.radii.lg,
            borderWidth: 1,
            borderColor: t.border,
            paddingBottom: insets.bottom + theme.space.sm,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: theme.space.sm,
              paddingHorizontal: theme.space.md,
              paddingTop: theme.space.md,
              paddingBottom: theme.space.sm,
              borderBottomWidth: 1,
              borderBottomColor: t.border,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: t.text, fontSize: theme.fontSizes.lg, fontWeight: theme.fontWeights.bold }}>
                {activeGroup ? activeGroup.name : 'Détail des dépenses'}
              </Text>
              <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>
                {monthLabel(month)} ·{' '}
                {activeGroup
                  ? `${activeGroup.expenses.length} dépense${activeGroup.expenses.length > 1 ? 's' : ''} · ${formatMoney(activeGroup.totalCents, currency)}`
                  : `${expenses.length} dépense${expenses.length > 1 ? 's' : ''} · ${formatMoney(monthTotal, currency)}`}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              onPress={handleRequestClose}
              style={{
                paddingHorizontal: theme.space.sm,
                paddingVertical: 4,
                borderRadius: theme.radii.sm,
                borderWidth: 1,
                borderColor: t.border,
              }}
            >
              <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>✕</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ padding: theme.space.md, gap: theme.space.xs }}>
            {activeGroup ? (
              <>
                <Pressable onPress={() => setSelected(null)} accessibilityRole="button">
                  <Text style={{ color: t.accentMuted, fontSize: theme.fontSizes.sm, fontWeight: theme.fontWeights.medium, paddingVertical: 4 }}>
                    ‹ Toutes les catégories
                  </Text>
                </Pressable>
                {activeGroup.expenses.map((expense) => (
                  <View
                    key={expense.id}
                    style={{
                      backgroundColor: t.surfaceRaised,
                      borderColor: t.border,
                      borderWidth: 1,
                      borderRadius: theme.radii.md,
                      paddingVertical: theme.space.sm,
                      paddingHorizontal: theme.space.md,
                      gap: 2,
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space.sm }}>
                      <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>
                        {formatDate(expense.date)}
                      </Text>
                      <Text style={{ color: t.text, fontSize: theme.fontSizes.sm, fontWeight: theme.fontWeights.bold }}>
                        −{formatMoney(expense.amountCents, currency)}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: expense.note?.trim() ? t.text : t.textMuted,
                        fontSize: theme.fontSizes.sm,
                        fontStyle: expense.note?.trim() ? 'normal' : 'italic',
                      }}
                    >
                      {expense.note?.trim() ? expense.note : 'Aucune note'}
                    </Text>
                  </View>
                ))}
              </>
            ) : groups.length === 0 ? (
              <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm, textAlign: 'center', paddingVertical: theme.space.xl }}>
                Aucune dépense enregistrée pour ce mois.
              </Text>
            ) : (
              groups.map((group) => (
                <Pressable
                  key={group.key}
                  onPress={() => setSelected(group.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${group.name}, ${group.expenses.length} dépenses`}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.space.sm,
                    paddingVertical: theme.space.sm,
                    paddingHorizontal: theme.space.xs,
                    borderRadius: theme.radii.md,
                  }}
                >
                  <Text style={{ fontSize: 18 }}>{categoryEmoji(group.icon)}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: theme.fontSizes.base }} numberOfLines={1}>
                      {group.name}
                    </Text>
                    <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>
                      {group.expenses.length} dépense{group.expenses.length > 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Text style={{ color: t.text, fontSize: theme.fontSizes.sm, fontWeight: theme.fontWeights.bold }}>
                    {formatMoney(group.totalCents, currency)}
                  </Text>
                  <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.base }}>›</Text>
                </Pressable>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
