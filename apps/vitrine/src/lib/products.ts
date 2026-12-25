import { categories, type CategoryId, type Product, type ShoeSize } from '../content/site';

const CATEGORY_IDS = new Set<string>(categories.map((category) => category.id));

/** Normalise un article renvoyé par l'API (données non fiables → objet typé ou null). */
export function parseProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.id !== 'string' || typeof value.name !== 'string') return null;
  if (typeof value.category !== 'string' || !CATEGORY_IDS.has(value.category)) return null;
  if (typeof value.image !== 'string' || typeof value.colorName !== 'string' || typeof value.colorHex !== 'string') return null;
  if (typeof value.priceFCFA !== 'number' || !Number.isFinite(value.priceFCFA)) return null;
  if (!Array.isArray(value.sizes)) return null;

  const sizes: ShoeSize[] = [];
  for (const entry of value.sizes) {
    if (!entry || typeof entry !== 'object') continue;
    const sizeValue = (entry as Record<string, unknown>).size;
    const inStock = (entry as Record<string, unknown>).inStock;
    if (typeof sizeValue === 'number' && typeof inStock === 'boolean') sizes.push({ size: sizeValue, inStock });
  }

  const product: Product = {
    id: value.id,
    name: value.name,
    category: value.category as CategoryId,
    image: value.image,
    colorName: value.colorName,
    colorHex: value.colorHex,
    priceFCFA: value.priceFCFA,
    sizes,
  };
  if (value.badge === 'Nouveauté' || value.badge === 'Rupture') product.badge = value.badge;
  return product;
}

/** Normalise la réponse `{ products: [...] }` de l'API. */
export function parseProducts(payload: unknown): Product[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const list = (payload as { products?: unknown }).products;
  if (!Array.isArray(list)) return null;
  return list.map(parseProduct).filter((product): product is Product => product !== null);
}
