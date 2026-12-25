import { beforeAll, describe, expect, it } from 'vitest';
import { computeStats, dayKey, type StatsCustomer, type StatsProduct, type StatsSale } from '../../server/stats';
import { decodeDataUrl, productSchema, slugify, uniqueSlug } from '../../server/validate';
import { createSessionToken, checkPassword, readCookie, safeEqual, sessionCookie, verifySessionToken } from '../../server/auth';

const NOW = new Date('2026-12-25T12:00:00.000Z');
const daysAgo = (days: number, hour = 10) => new Date(NOW.getTime() - days * 86_400_000 - (12 - hour) * 3_600_000);

const products: StatsProduct[] = [
  {
    id: 'derby-abidjan',
    name: 'Derby Abidjan',
    category: 'homme',
    priceFCFA: 28000,
    sizes: [
      { size: 40, inStock: true },
      { size: 41, inStock: false },
      { size: 42, inStock: true },
    ],
  },
  {
    id: 'sandale-plage',
    name: 'Sandale Plage',
    category: 'enfant',
    priceFCFA: 12000,
    sizes: [
      { size: 28, inStock: false },
      { size: 29, inStock: false },
    ],
  },
];

const customers: StatsCustomer[] = [
  { id: 'c1', createdAt: daysAgo(10) },
  { id: 'c2', createdAt: daysAgo(40) },
  { id: 'c3', createdAt: daysAgo(2) },
];

const sales: StatsSale[] = [
  { id: 's1', productName: 'Derby Abidjan', category: 'homme', size: 40, quantity: 1, unitPriceFCFA: 28000, channel: 'boutique', soldAt: daysAgo(1), customer: { name: 'Awa Koné' } },
  { id: 's2', productName: 'Derby Abidjan', category: 'homme', size: 42, quantity: 2, unitPriceFCFA: 28000, channel: 'whatsapp', soldAt: daysAgo(1, 9), customer: { name: 'Yao N’Dri' } },
  { id: 's3', productName: 'Sandale Plage', category: 'enfant', size: 28, quantity: 1, unitPriceFCFA: 12000, channel: 'whatsapp', soldAt: daysAgo(5), customer: null },
  { id: 's4', productName: 'Derby Abidjan', category: 'homme', size: 40, quantity: 1, unitPriceFCFA: 28000, channel: 'boutique', soldAt: daysAgo(45), customer: { name: 'Ancien client' } },
];

describe('tableau de bord : computeStats', () => {
  const stats = computeStats(products, sales, customers, NOW);

  it('compte les ventes, les articles vendus et le chiffre d’affaires', () => {
    expect(stats.sales.count).toBe(4);
    expect(stats.sales.units).toBe(5);
    expect(stats.sales.revenueFCFA).toBe(4 * 28000 + 12000);
  });

  it('sépare les 30 derniers jours du mois précédent', () => {
    expect(stats.sales.count30).toBe(3);
    expect(stats.sales.revenue30FCFA).toBe(3 * 28000 + 12000);
    // 30 j précédents : 28000 → variation (96000-28000)/28000 = +243 %
    expect(stats.sales.trendPct).toBe(Math.round(((96000 - 28000) / 28000) * 100));
  });

  it('renvoie trendPct = null quand il n’y a pas de base de comparaison', () => {
    expect(computeStats(products, sales.filter((sale) => sale.id !== 's4'), customers, NOW).sales.trendPct).toBeNull();
  });

  it('compte les clients et les nouveaux clients sur 30 jours', () => {
    expect(stats.clients.count).toBe(3);
    expect(stats.clients.new30).toBe(2);
  });

  it('calcule la disponibilité : articles avec au moins une pointure en stock', () => {
    expect(stats.stock.productsTotal).toBe(2);
    expect(stats.stock.productsAvailable).toBe(1);
    expect(stats.stock.sizesInStock).toBe(2);
    expect(stats.stock.sizesTotal).toBe(5);
    expect(stats.stock.ruptures.map((row) => row.id)).toEqual(['sandale-plage']);
  });

  it('produit 14 jours de série, du plus ancien au plus récent, et y range les ventes', () => {
    expect(stats.byDay).toHaveLength(14);
    expect(stats.byDay[0].date).toBe(dayKey(daysAgo(13)));
    expect(stats.byDay[13].date).toBe(dayKey(NOW));
    const total = stats.byDay.reduce((sum, day) => sum + day.revenueFCFA, 0);
    // s4 (45 jours) est hors fenêtre ; s1, s2 et s3 y sont.
    expect(total).toBe(3 * 28000 + 12000);
    const yesterday = stats.byDay.find((day) => day.date === dayKey(daysAgo(1)));
    expect(yesterday?.count).toBe(3);
    expect(yesterday?.revenueFCFA).toBe(84000);
  });

  it('classe les catégories et les meilleures ventes', () => {
    expect(stats.byCategory[0]).toEqual({ category: 'homme', count: 4, revenueFCFA: 112000 });
    expect(stats.byCategory[1]).toEqual({ category: 'enfant', count: 1, revenueFCFA: 12000 });
    expect(stats.topProducts[0]).toEqual({ name: 'Derby Abidjan', units: 4, revenueFCFA: 112000 });
  });

  it('liste les ventes récentes de la plus récente à la plus ancienne', () => {
    expect(stats.recentSales).toHaveLength(4);
    const dates = stats.recentSales.map((sale) => new Date(sale.soldAt).getTime());
    expect([...dates].sort((a, b) => b - a)).toEqual(dates);
    expect(stats.recentSales.some((sale) => sale.customerName === null)).toBe(true);
  });
});

describe('validation des articles', () => {
  const valid = {
    name: 'Sneaker Test',
    category: 'homme' as const,
    colorName: 'Bleu nuit',
    colorHex: '#1E3A5F',
    priceFCFA: 33000,
    badge: 'Nouveauté',
    image: '/images/products/derby-abidjan.jpg',
    sizes: [
      { size: 40, inStock: true },
      { size: 41, inStock: false },
    ],
  };

  it('accepte un article valide', () => {
    const parsed = productSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it('refuse un prix hors bornes, une couleur invalide, des pointures en double ou vides', () => {
    expect(productSchema.safeParse({ ...valid, priceFCFA: 100 }).success).toBe(false);
    expect(productSchema.safeParse({ ...valid, colorHex: 'rouge' }).success).toBe(false);
    expect(productSchema.safeParse({ ...valid, sizes: [] }).success).toBe(false);
    expect(
      productSchema.safeParse({
        ...valid,
        sizes: [
          { size: 40, inStock: true },
          { size: 40, inStock: false },
        ],
      }).success,
    ).toBe(false);
  });

  it('refuse une photo du catalogue hors du dossier autorisé', () => {
    expect(productSchema.safeParse({ ...valid, image: '/images/../secret.jpg' }).success).toBe(false);
    expect(productSchema.safeParse({ ...valid, image: 'https://exemple.test/x.jpg' }).success).toBe(false);
  });

  it('accepte une photo téléversée JPEG en data URL et la décode', () => {
    const dataUrl = `data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64')}`;
    const parsed = productSchema.safeParse({ ...valid, image: undefined, photoDataUrl: dataUrl });
    expect(parsed.success).toBe(true);
    const decoded = decodeDataUrl(dataUrl);
    expect(decoded.mime).toBe('image/jpeg');
    expect(decoded.bytes.length).toBe(4);
    expect(() => decodeDataUrl('data:text/html;base64,PHNjcmlwdD4=')).toThrow();
    // Photo refusée par le décodeur : erreur typée 400 (et non 500) pour le client.
    try {
      decodeDataUrl('data:text/html;base64,PHNjcmlwdD4=');
      expect.unreachable('decodeDataUrl aurait dû échouer');
    } catch (error) {
      expect((error as { status?: number }).status).toBe(400);
    }
  });

  it('génère des slugs lisibles et uniques', () => {
    expect(slugify('Sandale à talon Palmier')).toBe('sandale-a-talon-palmier');
    expect(slugify('Écolier')).toBe('ecolier');
    expect(uniqueSlug('Derby Abidjan', ['derby-abidjan'])).toBe('derby-abidjan-2');
    expect(uniqueSlug('Derby Abidjan', ['derby-abidjan', 'derby-abidjan-2'])).toBe('derby-abidjan-3');
    expect(uniqueSlug('Nouveau modèle', ['derby-abidjan'])).toBe('nouveau-modele');
  });
});

describe('session gérant', () => {
  beforeAll(() => {
    process.env.ADMIN_PASSWORD = 'mot-de-passe-test';
    process.env.ADMIN_SESSION_SECRET = 'secret-de-test-suffisamment-long';
  });

  it('signe et vérifie un jeton de session', () => {
    const now = Math.floor(Date.now() / 1000);
    const token = createSessionToken(now);
    expect(verifySessionToken(token, now)).toBe(true);
    expect(verifySessionToken(token, now + 12 * 3600 + 1)).toBe(false);
    expect(verifySessionToken(`${token}x`, now)).toBe(false);
    expect(verifySessionToken(undefined, now)).toBe(false);
  });

  it('compare les mots de passe sans révéler lequel diffère', () => {
    expect(checkPassword('mot-de-passe-test')).toBe(true);
    expect(checkPassword('mauvais')).toBe(false);
    expect(safeEqual('a', 'b')).toBe(false);
    expect(safeEqual('même', 'même')).toBe(true);
  });

  it('lit un cookie parmi plusieurs', () => {
    expect(readCookie('autre=1; soleya_admin=abc%2Edef; x=y', 'soleya_admin')).toBe('abc.def');
    expect(readCookie(undefined, 'soleya_admin')).toBeUndefined();
    // Cookie mal encodé : traité comme absent (401), jamais une exception.
    expect(readCookie('soleya_admin=%E0%A4%A', 'soleya_admin')).toBeUndefined();
  });

  it('émet un cookie httpOnly, SameSite=Lax et Secure en production', () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const header = sessionCookie('jeton');
      expect(header).toContain('HttpOnly');
      expect(header).toContain('SameSite=Lax');
      expect(header).toContain('Secure');
      expect(header).toContain('Max-Age=43200');
      const cleared = sessionCookie(null);
      expect(cleared).toContain('Max-Age=0');
      expect(cleared).toContain('Secure');
    } finally {
      if (previous === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previous;
    }
  });
});
