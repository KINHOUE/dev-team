import { describe, expect, it } from 'vitest';
import { categories, products } from '../content/site';
import { countProducts, filterProducts, isAvailable, stockSummary } from '../lib/catalog';
import { parseProduct, parseProducts } from '../lib/products';

describe('catalogue : filtres et disponibilité', () => {
  it('le filtre « tous » renvoie tout le catalogue', () => {
    expect(filterProducts(products, 'tous')).toHaveLength(products.length);
  });

  it('les compteurs par catégorie totalisent le catalogue', () => {
    const sum = categories.reduce((total, category) => total + countProducts(products, category.id), 0);
    expect(sum).toBe(products.length);
    expect(countProducts(products, 'tous')).toBe(products.length);
    for (const category of categories) {
      expect(filterProducts(products, category.id).every((product) => product.category === category.id)).toBe(true);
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
      expect(isAvailable(product), product.id).toBe(summary.available > 0);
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

describe('normalisation des articles renvoyés par l’API', () => {
  const sample = products[0];

  it('accepte un article complet', () => {
    const parsed = parseProduct(sample);
    expect(parsed).not.toBeNull();
    expect(parsed?.id).toBe(sample.id);
    expect(parsed?.sizes).toEqual(sample.sizes);
  });

  it('rejette les charges invalides', () => {
    expect(parseProduct(null)).toBeNull();
    expect(parseProduct({ id: 'x' })).toBeNull();
    expect(parseProduct({ ...sample, category: 'inconnue' })).toBeNull();
    expect(parseProduct({ ...sample, priceFCFA: 'cher' })).toBeNull();
    expect(parseProducts({ products: 'pas-un-tableau' })).toBeNull();
  });

  it('filtre les entrées corrompues d’une liste', () => {
    const parsed = parseProducts({ products: [sample, { id: 42 }, { ...sample, id: 'sans-sizes', sizes: 'non' }] });
    expect(parsed).toHaveLength(1);
    expect(parsed?.[0].id).toBe(sample.id);
  });

  it('ne conserve un badge que s’il est valide', () => {
    const parsed = parseProduct({ ...sample, badge: 'Promo' });
    expect(parsed?.badge).toBeUndefined();
  });
});
