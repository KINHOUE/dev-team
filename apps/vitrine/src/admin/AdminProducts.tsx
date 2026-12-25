import { useMemo, useState } from 'react';
import { Badge, Button, Card, Dialog, EmptyState, cx, useToast } from '@dev-team/design-system';
import { categories, type Product } from '../content/site';
import { stockSummary } from '../lib/catalog';
import { formatFCFA } from '../lib/format';
import { adminApi, errorMessage } from './api';
import { ProductFormDialog } from './ProductFormDialog';

interface AdminProductsProps {
  products: Product[];
  catalogImages: string[];
  loading: boolean;
  /** Recharge articles + statistiques après une écriture. */
  onChanged: () => Promise<void>;
}

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(categories.map((entry) => [entry.id, entry.label]));

/** Gestion des articles : liste dense, ajout, modification, suppression. */
export function AdminProducts({ products, catalogImages, loading, onChanged }: AdminProductsProps) {
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const summary = useMemo(() => {
    const total = products.length;
    const available = products.filter((product) => product.sizes.some((entry) => entry.inStock)).length;
    return { total, available };
  }, [products]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setFormOpen(true);
  }

  async function handleSaved(product: Product, created: boolean) {
    setFormOpen(false);
    setEditing(null);
    toast(created ? `Article « ${product.name} » ajouté au catalogue.` : `Article « ${product.name} » mis à jour.`, 'success');
    await onChanged();
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await adminApi.deleteProduct(deleting.id);
      toast(`Article « ${deleting.name} » supprimé.`, 'success');
      setDeleting(null);
      await onChanged();
    } catch (error) {
      setDeleteError(errorMessage(error));
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-text-muted">
          <span className="font-semibold text-text">{summary.total} article{summary.total > 1 ? 's' : ''}</span> au
          catalogue · <span className="font-semibold text-success">{summary.available} disponible{summary.available > 1 ? 's' : ''}</span>
        </p>
        <Button onClick={openCreate} className="font-semibold">
          + Ajouter un article
        </Button>
      </div>

      {loading && products.length === 0 ? (
        <Card padding="md">
          <p className="text-sm text-text-muted">Chargement du catalogue…</p>
        </Card>
      ) : products.length === 0 ? (
        <EmptyState
          title="Aucun article"
          description="Ajoutez votre premier article : il apparaîtra aussitôt dans la collection du site."
          action={
            <Button onClick={openCreate} className="font-semibold">
              + Ajouter un article
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-2" data-testid="admin-product-list">
          {products.map((product) => {
            const stock = stockSummary(product);
            const out = stock.available === 0;
            return (
              <li
                key={product.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-gradient-to-b from-surface-raised to-surface px-3 py-2"
                data-product-id={product.id}
              >
                <img
                  src={product.image}
                  alt=""
                  width={64}
                  height={43}
                  loading="lazy"
                  className="h-11 w-16 shrink-0 rounded-md border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-text">{product.name}</p>
                    {product.badge ? (
                      <Badge tone={product.badge === 'Nouveauté' ? 'accent' : 'danger'} className="text-[10px]">
                        {product.badge}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-text-muted">
                    <span>{CATEGORY_LABELS[product.category] ?? product.category}</span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full border border-border-strong"
                        style={{ backgroundColor: product.colorHex }}
                      />
                      {product.colorName}
                    </span>
                    <span className="font-semibold tabular-nums text-text">{formatFCFA(product.priceFCFA)}</span>
                  </p>
                </div>
                <span
                  className={cx(
                    'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                    out ? 'bg-danger-soft text-danger' : stock.available < stock.total ? 'bg-warning-soft text-warning' : 'bg-success-soft text-success',
                  )}
                  title="Pointures en stock"
                >
                  {out ? 'Rupture' : `${stock.available}/${stock.total} en stock`}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(product)} aria-label={`Modifier ${product.name}`}>
                    Modifier
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleting(product);
                    }}
                    aria-label={`Supprimer ${product.name}`}
                  >
                    Supprimer
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ProductFormDialog
        open={formOpen}
        product={editing}
        catalogImages={catalogImages}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={(product, created) => void handleSaved(product, created)}
      />

      <Dialog
        open={deleting !== null}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
        title="Supprimer l’article"
        description={deleting ? `« ${deleting.name} » disparaîtra définitivement du catalogue public.` : undefined}
        size="sm"
        closeOnBackdrop={!deleteBusy}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)} disabled={deleteBusy}>
              Annuler
            </Button>
            <Button variant="danger" onClick={() => void confirmDelete()} disabled={deleteBusy} className="font-semibold">
              {deleteBusy ? 'Suppression…' : 'Supprimer'}
            </Button>
          </>
        }
      >
        {deleteError ? (
          <p role="alert" className="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
            {deleteError}
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-text-muted">
            Les ventes déjà enregistrées pour cet article restent dans l’historique (elles conservent le nom du modèle).
          </p>
        )}
      </Dialog>
    </div>
  );
}
