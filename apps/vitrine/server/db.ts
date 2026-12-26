import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';

/**
 * Client Prisma unique (réutilisé entre invocations serverless via globalThis).
 * DATABASE_URL doit porter `?schema=soleya` : les tables de l'espace gérant vivent
 * dans leur propre schéma Postgres.
 *
 * Prisma 7 : plus de moteur Rust embarqué, un adaptateur pilote (pg) est requis.
 * `connectionTimeoutMillis` aligne le pool pg sur l'ancien délai Prisma (5 s).
 */
const globalForPrisma = globalThis as unknown as { soleyaPrisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  // Prisma 6 lisait `?schema=soleya` dans l'URL ; avec l'adaptateur pg il faut le passer
  // explicitement, sinon les requêtes visent le schéma `public`.
  const schema = connectionString ? new URL(connectionString).searchParams.get('schema') ?? undefined : undefined;
  const adapter = new PrismaPg(
    {
      connectionString,
      connectionTimeoutMillis: 5_000,
    },
    schema ? { schema } : undefined,
  );
  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient = globalForPrisma.soleyaPrisma ?? createPrismaClient();

globalForPrisma.soleyaPrisma = prisma;
