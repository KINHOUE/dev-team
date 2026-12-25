import { products, type CategoryId, type Product } from '../content/site';

/** Filtre de la collection : « tous » ou une catégorie. */
export type CatalogFilter = 'tous' | CategoryId;

/** Produits visibles pour un filtre donné. */
export function filterProducts(filter: CatalogFilter): Product[] {
  return filter === 'tous' ? products : products.filter((product) => product.category === filter);
}

/** Nombre de produits par filtre (badges des pills). */
export function countProducts(filter: CatalogFilter): number {
  return filterProducts(filter).length;
}

export interface StockSummary {
  available: number;
  total: number;
  /** Libellé court « 5/8 en stock », ou null si aucune pointure n'est disponible. */
  label: string | null;
}

/** Synthèse des pointures en stock d'un produit. */
export function stockSummary(product: Product): StockSummary {
  const total = product.sizes.length;
  const available = product.sizes.filter((entry) => entry.inStock).length;
  return {
    available,
    total,
    label: total === 0 || available === 0 ? null : `${available}/${total} en stock`,
  };
}
