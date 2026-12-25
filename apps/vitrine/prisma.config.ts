import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

/**
 * Configuration Prisma CLI (Prisma 7+).
 * `prisma generate` est lancé par `postinstall` ; `prisma db push` lit l'URL ici.
 * Le runtime (server/db.ts) lit DATABASE_URL directement via l'adaptateur pg.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
