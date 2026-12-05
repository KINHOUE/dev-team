#!/usr/bin/env node
/**
 * Lanceur local de la synchronisation du design system.
 *
 * Sur Vercel, seul apps/web est téléversé : le paquet packages/design-system et
 * le script de la racine du monorepo n'existent pas. Dans ce cas on ne fait rien
 * et le build utilise la copie vendorisée (apps/web/design-system), qui est
 * versionnée et maintenue à jour par `npm run dev` / `npm run build` en local.
 */
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const script = resolve(here, '..', '..', '..', 'scripts', 'sync-design-system.mjs');

if (!existsSync(script)) {
  console.log('[sync-ds] monorepo absent (build Vercel) — copie vendorisée utilisée telle quelle.');
  process.exit(0);
}

const result = spawnSync(process.execPath, [script], { stdio: 'inherit' });
process.exit(result.status ?? 0);
