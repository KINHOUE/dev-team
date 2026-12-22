import { describe, expect, it } from 'vitest';
import {
  categories,
  categorySizeRange,
  faq,
  legalPages,
  products,
  reassurance,
  testimonials,
  type LegalPageContent,
} from '../content/site';
import { illustrationRegistry } from '../illustrations';

const legalEntries: Array<[string, LegalPageContent]> = Object.entries(legalPages);

describe('invariants du contenu Soleya', () => {
  it('15 produits aux identifiants uniques', () => {
    expect(products).toHaveLength(15);
    const ids = products.map((product) => product.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('couvre les 3 catégories avec les bonnes quantités', () => {
    expect(categories.map((category) => category.id)).toEqual(['homme', 'femme', 'enfant']);
    const counts = Object.fromEntries(
      categories.map((category) => [
        category.id,
        products.filter((product) => product.category === category.id).length,
      ]),
    );
    expect(counts).toEqual({ homme: 5, femme: 6, enfant: 4 });
  });

  it('chaque produit a au moins une pointure et un prix entier > 0', () => {
    for (const product of products) {
      expect(product.sizes.length, product.id).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(product.priceFCFA), product.id).toBe(true);
      expect(product.priceFCFA, product.id).toBeGreaterThan(0);
      expect(product.colorHex, product.id).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(product.colorName.trim().length, product.id).toBeGreaterThan(0);
    }
  });

  it('les pointures sont dans la plage de la catégorie et uniques/triées', () => {
    for (const product of products) {
      const range = categorySizeRange[product.category];
      const sizes = product.sizes.map((entry) => entry.size);
      expect(new Set(sizes).size, product.id).toBe(sizes.length);
      expect(sizes, product.id).toEqual([...sizes].sort((a, b) => a - b));
      for (const size of sizes) {
        expect(size, `${product.id} pointure ${size}`).toBeGreaterThanOrEqual(range.min);
        expect(size, `${product.id} pointure ${size}`).toBeLessThanOrEqual(range.max);
      }
    }
  });

  it('comporte au moins une pointure en rupture et un produit en rupture totale', () => {
    const outOfStockSizes = products.flatMap((product) =>
      product.sizes.filter((entry) => !entry.inStock).map((entry) => ({ id: product.id, size: entry.size })),
    );
    expect(outOfStockSizes.length).toBeGreaterThanOrEqual(1);

    const outOfStockProducts = products.filter((product) => product.sizes.some((entry) => !entry.inStock));
    expect(outOfStockProducts.length).toBeGreaterThanOrEqual(2);

    const fullyOut = products.filter(
      (product) => product.sizes.length > 0 && product.sizes.every((entry) => !entry.inStock),
    );
    expect(fullyOut.length).toBeGreaterThanOrEqual(1);
    expect(fullyOut.some((product) => product.badge === 'Rupture')).toBe(true);
  });

  it('chaque illustration existe dans le registre SVG', () => {
    for (const product of products) {
      expect(illustrationRegistry[product.illustration], product.id).toBeTypeOf('function');
    }
    expect(Object.keys(illustrationRegistry)).toHaveLength(15);
  });

  it('au moins 6 témoignages complets avec note entre 1 et 5', () => {
    expect(testimonials.length).toBeGreaterThanOrEqual(6);
    for (const item of testimonials) {
      expect(item.name.trim().length, item.name).toBeGreaterThan(0);
      expect(item.location.trim().length, item.name).toBeGreaterThan(0);
      expect(item.product.trim().length, item.name).toBeGreaterThan(0);
      expect(item.text.trim().length, item.name).toBeGreaterThan(40);
      expect(item.date.trim().length, item.name).toBeGreaterThan(0);
      expect(Number.isInteger(item.rating), item.name).toBe(true);
      expect(item.rating, item.name).toBeGreaterThanOrEqual(1);
      expect(item.rating, item.name).toBeLessThanOrEqual(5);
    }
  });

  it('comporte 5 questions FAQ et 4 points de réassurance', () => {
    expect(faq).toHaveLength(5);
    for (const item of faq) {
      expect(item.question.trim().length).toBeGreaterThan(5);
      expect(item.answer.trim().length).toBeGreaterThan(30);
    }
    expect(reassurance).toHaveLength(4);
  });

  it('les 3 pages légales sont non vides et complètes', () => {
    expect(legalEntries).toHaveLength(3);
    for (const [key, page] of legalEntries) {
      expect(page.title.trim().length, key).toBeGreaterThan(3);
      expect(page.notice, key).toContain('à faire valider par un juriste');
      expect(page.sections.length, key).toBeGreaterThanOrEqual(5);
      const totalLength = page.sections
        .flatMap((section) => section.paragraphs)
        .join(' ')
        .trim().length;
      expect(totalLength, key).toBeGreaterThan(400);
      for (const section of page.sections) {
        expect(section.title.trim().length, `${key} / ${section.id}`).toBeGreaterThan(0);
        expect(section.paragraphs.length, `${key} / ${section.id}`).toBeGreaterThan(0);
        expect(section.paragraphs.every((paragraph) => paragraph.trim().length > 0)).toBe(true);
      }
    }
  });
});
