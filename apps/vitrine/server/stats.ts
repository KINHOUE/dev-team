/**
 * Calculs du tableau de bord de l'espace gérant — fonctions pures, testables sans base.
 * Les montants sont en FCFA entiers (jamais de flottant).
 */

export interface StatsProduct {
  id: string;
  name: string;
  category: string;
  priceFCFA: number;
  sizes: { size: number; inStock: boolean }[];
}

export interface StatsSale {
  id: string;
  productName: string;
  category: string;
  size: number | null;
  quantity: number;
  unitPriceFCFA: number;
  channel: string;
  soldAt: Date | string;
  customerId?: string | null;
  customer?: { name: string } | null;
}

export interface StatsCustomer {
  id: string;
  createdAt: Date | string;
}

export interface DashboardStats {
  sales: {
    count: number;
    units: number;
    revenueFCFA: number;
    count30: number;
    revenue30FCFA: number;
    /** Variation du chiffre d'affaires sur 30 jours vs les 30 jours précédents (en %, null si pas de base). */
    trendPct: number | null;
  };
  clients: { count: number; new30: number };
  stock: {
    productsAvailable: number;
    productsTotal: number;
    sizesInStock: number;
    sizesTotal: number;
    ruptures: { id: string; name: string; available: number; total: number }[];
  };
  byDay: { date: string; revenueFCFA: number; count: number }[];
  byCategory: { category: string; count: number; revenueFCFA: number }[];
  topProducts: { name: string; units: number; revenueFCFA: number }[];
  recentSales: {
    id: string;
    productName: string;
    size: number | null;
    quantity: number;
    unitPriceFCFA: number;
    channel: string;
    soldAt: string;
    customerName: string | null;
  }[];
}

const DAY_MS = 86_400_000;

/** Clé de jour UTC « AAAA-MM-JJ ». */
export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function computeStats(
  products: StatsProduct[],
  sales: StatsSale[],
  customers: StatsCustomer[],
  now: Date = new Date(),
): DashboardStats {
  const nowMs = now.getTime();
  const start30 = nowMs - 30 * DAY_MS;
  const start60 = nowMs - 60 * DAY_MS;

  let revenueFCFA = 0;
  let units = 0;
  let count30 = 0;
  let revenue30FCFA = 0;
  let revenuePrev30FCFA = 0;

  for (const sale of sales) {
    const total = sale.quantity * sale.unitPriceFCFA;
    const soldMs = new Date(sale.soldAt).getTime();
    revenueFCFA += total;
    units += sale.quantity;
    if (soldMs >= start30 && soldMs <= nowMs) {
      count30 += 1;
      revenue30FCFA += total;
    } else if (soldMs >= start60 && soldMs < start30) {
      revenuePrev30FCFA += total;
    }
  }

  const trendPct =
    revenuePrev30FCFA > 0 ? Math.round(((revenue30FCFA - revenuePrev30FCFA) / revenuePrev30FCFA) * 100) : null;

  // Série journalière sur 14 jours (du plus ancien au plus récent), jours sans vente inclus.
  const byDay: DashboardStats['byDay'] = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const day = new Date(nowMs - offset * DAY_MS);
    byDay.push({ date: dayKey(day), revenueFCFA: 0, count: 0 });
  }
  const dayIndex = new Map(byDay.map((entry, index) => [entry.date, index]));
  for (const sale of sales) {
    const index = dayIndex.get(dayKey(new Date(sale.soldAt)));
    if (index === undefined) continue;
    byDay[index].revenueFCFA += sale.quantity * sale.unitPriceFCFA;
    byDay[index].count += sale.quantity;
  }

  // Répartition par catégorie et meilleures ventes.
  const categories = new Map<string, { count: number; revenueFCFA: number }>();
  const productTotals = new Map<string, { units: number; revenueFCFA: number }>();
  for (const sale of sales) {
    const total = sale.quantity * sale.unitPriceFCFA;
    const categoryEntry = categories.get(sale.category) ?? { count: 0, revenueFCFA: 0 };
    categoryEntry.count += sale.quantity;
    categoryEntry.revenueFCFA += total;
    categories.set(sale.category, categoryEntry);

    const productEntry = productTotals.get(sale.productName) ?? { units: 0, revenueFCFA: 0 };
    productEntry.units += sale.quantity;
    productEntry.revenueFCFA += total;
    productTotals.set(sale.productName, productEntry);
  }
  const byCategory = [...categories.entries()]
    .map(([category, entry]) => ({ category, ...entry }))
    .sort((a, b) => b.revenueFCFA - a.revenueFCFA);
  const topProducts = [...productTotals.entries()]
    .map(([name, entry]) => ({ name, ...entry }))
    .sort((a, b) => b.units - a.units || b.revenueFCFA - a.revenueFCFA)
    .slice(0, 5);

  // Stock : un article est « disponible » s'il reste au moins une pointure en stock.
  let sizesInStock = 0;
  let sizesTotal = 0;
  const ruptures: DashboardStats['stock']['ruptures'] = [];
  for (const product of products) {
    const total = product.sizes.length;
    const available = product.sizes.filter((entry) => entry.inStock).length;
    sizesInStock += available;
    sizesTotal += total;
    if (available === 0) ruptures.push({ id: product.id, name: product.name, available, total });
  }
  const productsAvailable = products.length - ruptures.length;

  const new30 = customers.filter((customer) => {
    const createdMs = new Date(customer.createdAt).getTime();
    return createdMs >= start30 && createdMs <= nowMs;
  }).length;

  const recentSales = [...sales]
    .sort((a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime())
    .slice(0, 8)
    .map((sale) => ({
      id: sale.id,
      productName: sale.productName,
      size: sale.size,
      quantity: sale.quantity,
      unitPriceFCFA: sale.unitPriceFCFA,
      channel: sale.channel,
      soldAt: new Date(sale.soldAt).toISOString(),
      customerName: sale.customer?.name ?? null,
    }));

  return {
    sales: {
      count: sales.length,
      units,
      revenueFCFA,
      count30,
      revenue30FCFA,
      trendPct,
    },
    clients: { count: customers.length, new30 },
    stock: {
      productsAvailable,
      productsTotal: products.length,
      sizesInStock,
      sizesTotal,
      ruptures,
    },
    byDay,
    byCategory,
    topProducts,
    recentSales,
  };
}
