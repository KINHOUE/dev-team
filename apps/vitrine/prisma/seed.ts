/**
 * Initialise l'espace gérant Soleya :
 *   1. synchronise les 15 articles du catalogue statique (src/content/site.ts) vers la table Product ;
 *   2. si aucune vente n'existe, insère un jeu de VENTES ET CLIENTS DE DÉMONSTRATION
 *      (30 derniers jours) pour alimenter le tableau de bord.
 *
 * Usage : `npm run db:seed` (DATABASE_URL avec ?schema=soleya).
 * Idempotent : relancer ne duplique ni articles ni ventes de démo.
 */
import { PrismaClient } from '@prisma/client';
import { products } from '../src/content/site';

const prisma = new PrismaClient();

/** PRNG déterministe (mulberry32) : le jeu de démo est reproductible. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CUSTOMERS: { name: string; phone: string }[] = [
  { name: 'Awa Koné', phone: '+225 07 12 34 56 78' },
  { name: 'Yao N’Dri', phone: '+225 05 44 21 10 03' },
  { name: 'Mariam Traoré', phone: '+225 01 02 55 78 90' },
  { name: 'Kouassi Benjamin', phone: '+225 07 88 45 12 30' },
  { name: 'Fatou Diallo', phone: '+225 05 66 09 31 44' },
  { name: 'Serge Aka', phone: '+225 01 45 77 23 12' },
  { name: 'Aïcha Bamba', phone: '+225 07 33 90 41 25' },
  { name: 'Jean-Marc Zadi', phone: '+225 05 11 62 80 74' },
  { name: 'Grâce Offoumou', phone: '+225 01 90 26 58 37' },
  { name: 'Ibrahim Coulibaly', phone: '+225 07 04 73 19 66' },
  { name: 'Prisca Gbagbo', phone: '+225 05 78 30 12 49' },
  { name: 'Didier Assi', phone: '+225 01 23 87 64 05' },
  { name: 'Salimata Cissé', phone: '+225 07 51 39 08 27' },
  { name: 'Hervé Koffi', phone: '+225 05 20 96 57 13' },
  { name: 'Nadège Yapo', phone: '+225 01 67 42 85 39' },
  { name: 'Moussa Ouattara', phone: '+225 07 09 74 61 52' },
  { name: 'Christelle Ehouman', phone: '+225 05 35 18 90 46' },
  { name: 'Franck Kouamé', phone: '+225 01 82 53 27 70' },
  { name: 'Djeneba Touré', phone: '+225 07 26 64 15 83' },
  { name: 'Patrick Yao', phone: '+225 05 49 03 72 18' },
  { name: 'Estelle Niamké', phone: '+225 01 58 36 94 21' },
  { name: 'Adama Konaté', phone: '+225 07 71 20 48 95' },
  { name: 'Rosine Ahou', phone: '+225 05 92 67 31 06' },
  { name: 'Kevin Brou', phone: '+225 01 14 50 82 63' },
];

async function main() {
  // 1) Articles du catalogue statique → base (upsert, sans écraser une fiche déjà modifiée : create only)
  let created = 0;
  for (const [index, product] of products.entries()) {
    const existing = await prisma.product.findUnique({ where: { id: product.id } });
    if (existing) continue;
    await prisma.product.create({
      data: {
        id: product.id,
        name: product.name,
        category: product.category,
        image: product.image,
        colorName: product.colorName,
        colorHex: product.colorHex,
        priceFCFA: product.priceFCFA,
        badge: product.badge ?? null,
        sizes: product.sizes as unknown as object,
        position: (index + 1) * 10,
      },
    });
    created += 1;
  }

  const saleCount = await prisma.sale.count();
  if (saleCount > 0) {
    console.log(`Articles créés : ${created}. Ventes déjà présentes (${saleCount}) — pas de jeu de démo ajouté.`);
    return;
  }

  // 2) Clients + ventes de démonstration
  const customers = [];
  for (const [index, customer] of CUSTOMERS.entries()) {
    const createdAt = new Date(Date.now() - (55 - index * 2) * 86_400_000);
    customers.push(await prisma.customer.create({ data: { ...customer, createdAt } }));
  }

  const random = rng(20261225);
  const now = Date.now();
  const DAYS = 30;
  const saleRows: {
    productName: string;
    category: string;
    size: number | null;
    quantity: number;
    unitPriceFCFA: number;
    channel: string;
    customerId: string;
    soldAt: Date;
  }[] = [];

  for (let day = DAYS - 1; day >= 0; day -= 1) {
    // 1 à 4 ventes par jour, un peu plus le week-end.
    const dayDate = new Date(now - day * 86_400_000);
    const weekend = dayDate.getDay() === 6 || dayDate.getDay() === 0;
    const count = Math.floor(random() * (weekend ? 4 : 3)) + (weekend ? 2 : 1);
    for (let i = 0; i < count; i += 1) {
      const product = products[Math.floor(random() * products.length)];
      const available = product.sizes.filter((entry) => entry.inStock);
      const quantity = random() < 0.18 ? 2 : 1;
      saleRows.push({
        productName: product.name,
        category: product.category,
        size: available.length ? available[Math.floor(random() * available.length)].size : null,
        quantity,
        unitPriceFCFA: product.priceFCFA,
        channel: random() < 0.6 ? 'whatsapp' : 'boutique',
        customerId: customers[Math.floor(random() * customers.length)].id,
        soldAt: new Date(dayDate.getTime() - Math.floor(random() * 8 * 3_600_000)),
      });
    }
  }

  await prisma.sale.createMany({ data: saleRows });
  console.log(`Articles créés : ${created}. Démo : ${customers.length} clients, ${saleRows.length} ventes.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
