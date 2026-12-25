import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Skeleton, Tabs, ToastProvider, useToast } from '@dev-team/design-system';
import type { Product } from '../content/site';
import { products as seedProducts } from '../content/site';
import type { DashboardStats } from '../../server/stats';
import { useCatalog } from '../catalog/CatalogProvider';
import { AdminApiError, adminApi, errorMessage } from '../admin/api';
import { AdminLogin } from '../admin/AdminLogin';
import { AdminDashboard } from '../admin/AdminDashboard';
import { AdminProducts } from '../admin/AdminProducts';
import { Logo } from '../components/ui/Logo';

type Session = 'loading' | 'out' | 'in';
type AdminTab = 'dashboard' | 'articles';

/** Photos livrées dans public/images/products (choix possibles pour un nouvel article). */
const CATALOG_IMAGES = seedProducts.map((product) => product.image).filter((image) => image.startsWith('/images/products/'));

function AdminShell({ onSignOut }: { onSignOut: () => void }) {
  const { toast } = useToast();
  const { refresh: refreshCatalog } = useCatalog();
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextStats, nextProducts] = await Promise.all([adminApi.stats(), adminApi.products()]);
      setStats(nextStats);
      setProducts(nextProducts);
      // Le catalogue public (accueil) reflète immédiatement les changements.
      void refreshCatalog();
    } catch (caught) {
      if (caught instanceof AdminApiError && caught.status === 401) {
        onSignOut();
        return;
      }
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [onSignOut, refreshCatalog]);

  useEffect(() => {
    void load();
  }, [load]);

  async function signOut() {
    try {
      await adminApi.logout();
    } catch {
      // Déconnexion locale même si l'appel échoue.
    }
    onSignOut();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <a href="/" aria-label="Soleya — accueil">
              <Logo />
            </a>
            <span className="rounded-full border border-accent/30 bg-accent/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-muted">
              Espace gérant
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-text-muted transition-colors hover:bg-surface-raised hover:text-text"
            >
              Voir le site
            </a>
            <Button variant="secondary" size="sm" onClick={() => void signOut()}>
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs
            items={[
              { id: 'dashboard', label: 'Tableau de bord' },
              { id: 'articles', label: 'Articles', badge: products.length },
            ]}
            active={tab}
            onChange={(id) => setTab(id as AdminTab)}
            ariaLabel="Sections de l’espace gérant"
          />
          <Button variant="secondary" size="sm" onClick={() => void load()} disabled={loading}>
            {loading ? 'Actualisation…' : 'Actualiser'}
          </Button>
        </div>

        <div className="mt-4">
          {error ? (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger"
            >
              <span>{error}</span>
              <Button variant="secondary" size="sm" onClick={() => void load()}>
                Réessayer
              </Button>
            </div>
          ) : null}

          {loading && !stats ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy="true">
              {[0, 1, 2, 3].map((key) => (
                <Skeleton key={key} className="h-[86px] rounded-xl" />
              ))}
              <Skeleton className="col-span-2 h-44 rounded-xl lg:col-span-3" />
              <Skeleton className="h-44 rounded-xl" />
            </div>
          ) : tab === 'dashboard' ? (
            stats ? (
              <AdminDashboard stats={stats} demo />
            ) : null
          ) : (
            <AdminProducts
              products={products}
              catalogImages={CATALOG_IMAGES}
              loading={loading}
              onChanged={async () => {
                await load();
                toast('Catalogue public mis à jour.', 'info');
              }}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-border px-4 py-3 text-center text-[11px] text-text-muted">
        Soleya · Espace gérant — accès protégé par mot de passe. Session de 12 h.
      </footer>
    </div>
  );
}

/** Page /admin : connexion puis tableau de bord + gestion des articles. */
export function AdminPage() {
  const [session, setSession] = useState<Session>('loading');

  useEffect(() => {
    let cancelled = false;
    adminApi
      .session()
      .then((result) => {
        if (!cancelled) setSession(result.authenticated ? 'in' : 'out');
      })
      .catch(() => {
        if (!cancelled) setSession('out');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = useCallback(() => setSession('out'), []);

  return (
    <ToastProvider>
      <div className="min-h-screen">
        {session === 'loading' ? (
          <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-3 px-4">
            <Badge tone="accent">Espace gérant</Badge>
            <Skeleton className="h-40 w-full max-w-sm rounded-xl" />
          </div>
        ) : session === 'out' ? (
          <AdminLogin onSuccess={() => setSession('in')} />
        ) : (
          <AdminShell onSignOut={handleSignOut} />
        )}
      </div>
    </ToastProvider>
  );
}
