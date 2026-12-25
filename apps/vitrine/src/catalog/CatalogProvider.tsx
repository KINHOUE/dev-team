import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { products as seedProducts, type Product } from '../content/site';
import { parseProducts } from '../lib/products';

interface CatalogValue {
  products: Product[];
  /** `api` : catalogue lu depuis la base (espace gérant) ; `seed` : repli sur le contenu statique. */
  source: 'api' | 'seed';
  loading: boolean;
  /** Recharge le catalogue depuis l'API (après ajout/modification d'un article). */
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogValue>({
  products: seedProducts,
  source: 'seed',
  loading: false,
  refresh: async () => {},
});

/**
 * Catalogue vivant : charge `/api/products` au montage et retombe sur le catalogue
 * statique (`content/site.ts`) si l'API est indisponible ou vide — le site reste
 * affichable même sans backend.
 */
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [source, setSource] = useState<'api' | 'seed'>('seed');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/products', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const parsed = parseProducts(await response.json());
      if (parsed && parsed.length > 0) {
        setProducts(parsed);
        setSource('api');
      }
    } catch {
      // API injoignable : on garde le catalogue statique.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<CatalogValue>(() => ({ products, source, loading, refresh }), [products, source, loading, refresh]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  return useContext(CatalogContext);
}
