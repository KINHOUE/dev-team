import { PrismaClient } from '@prisma/client';

/**
 * Client Prisma unique (réutilisé entre invocations serverless via globalThis).
 * DATABASE_URL doit porter `?schema=soleya` : les tables de l'espace gérant vivent
 * dans leur propre schéma Postgres.
 */
const globalForPrisma = globalThis as unknown as { soleyaPrisma?: PrismaClient };

export const prisma: PrismaClient = globalForPrisma.soleyaPrisma ?? new PrismaClient();

globalForPrisma.soleyaPrisma = prisma;
