import { execSync } from 'node:child_process';
import { resolveTestUrl } from './test-db';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Exécuté UNE seule fois par Vitest, avant tous les fichiers de test. */
export default async function globalSetup(): Promise<void> {
  const testUrl = resolveTestUrl();
  const env = { ...process.env, DATABASE_URL: testUrl };

  // La base Neon (plan gratuit) s'auto-suspend après ~5 min d'inactivité et son
  // réveil (cold start) est intermittent : on réessaie le reset en cas d'échec.
  const maxAttempts = 5;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      execSync('npx prisma db push --force-reset --skip-generate', {
        cwd: process.cwd(),
        env,
        stdio: 'inherit',
      });
      return;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      console.warn(
        `[globalSetup] db push échoué (tentative ${attempt}/${maxAttempts}) — nouvel essai dans 10 s…`,
      );
      await sleep(10000);
    }
  }
}
