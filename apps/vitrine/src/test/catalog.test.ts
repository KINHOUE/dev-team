import { describe, expect, it } from 'vitest';
import { categories, products } from '../content/site';
import { countProducts, filterProducts, stockSummary } from '../lib/catalog';

describe('catalogue : filtres et disponibilité', () => {
  it('le filtre « tous » renvoie tout le catalogue', () => {
    expect(filterProducts('tous')).toHaveLength(products.length);
  });

  it('les compteurs par catégorie totalisent le catalogue', () => {
    const sum = categories.reduce((total, category) => total + countProducts(category.id), 0);
    expect(sum).toBe(products.length);
    expect(countProducts('tous')).toBe(products.length);
    for (const category of categories) {
      expect(filterProducts(category.id).every((product) => product.category === category.id)).toBe(true);
    }
  });

  it('la synthèse de stock compte les pointures disponibles', () => {
    for (const product of products) {
      const summary = stockSummary(product);
      expect(summary.total, product.id).toBe(product.sizes.length);
      expect(summary.available, product.id).toBe(product.sizes.filter((entry) => entry.inStock).length);
      if (summary.available === 0) {
        expect(summary.label, product.id).toBeNull();
      } else {
        expect(summary.label, product.id).toBe(`${summary.available}/${summary.total} en stock`);
      }
    }
  });

  it('au moins un produit affiche un ratio partiel de disponibilité', () => {
    const partial = products.filter((product) => {
      const summary = stockSummary(product);
      return summary.available > 0 && summary.available < summary.total;
    });
    expect(partial.length).toBeGreaterThanOrEqual(1);
  });
});
