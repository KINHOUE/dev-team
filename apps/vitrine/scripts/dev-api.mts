/**
 * Serveur local de l'API (développement uniquement) : `npm run dev:api`.
 * Expose le même handler que la fonction serverless Vercel sur http://127.0.0.1:8787,
 * proxifié par Vite sous /api (voir vite.config.ts).
 */
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) process.env[match[1]] ??= match[2].trim().replace(/^"|"$/g, '');
  }
}

// Import dynamique APRÈS le chargement de .env : en Prisma 7 le client lit
// DATABASE_URL dès sa construction (adaptateur pg), pas à la première requête.
const { createHandler } = await import('../server/handler');

const port = Number(process.env.API_PORT ?? 8787);
const handler = createHandler();

http
  .createServer((req, res) => {
    void handler(req, res);
  })
  .listen(port, '127.0.0.1', () => {
    console.log(`[dev-api] http://127.0.0.1:${port} (proxy Vite : /api)`);
  });
