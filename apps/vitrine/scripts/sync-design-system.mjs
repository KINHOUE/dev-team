#!/usr/bin/env node
/**
 * Synchronise le paquet packages/design-system vers la copie vendorisée
 * apps/vitrine/design-system (versionnée dans git) avant `dev` et `build`.
 *
 * Sur Vercel, seul apps/vitrine est téléversé : packages/design-system est absent.
 * Dans ce cas on sort en 0 et le build utilise la copie vendorisée telle quelle.
 * Ne jamais éditer apps/vitrine/design-system à la main.
 */
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = resolve(here, '..');
const source = resolve(appRoot, '..', '..', 'packages', 'design-system');
const target = join(appRoot, 'design-system');

/** Fichiers/dossiers copiés — liste volontairement explicite. */
const ENTRIES = ['src', 'tailwind.config.ts', 'package.json', 'tsconfig.json'];

if (!existsSync(source)) {
  console.log('[sync-ds] packages/design-system absent (build Vercel) — copie vendorisée utilisée telle quelle.');
  process.exit(0);
}

mkdirSync(target, { recursive: true });

for (const entry of ENTRIES) {
  const from = join(source, entry);
  const to = join(target, entry);
  if (!existsSync(from)) {
    console.warn(`[sync-ds] entrée absente, ignorée : ${entry}`);
    continue;
  }
  cpSync(from, to, { recursive: true });
}

console.log(`[sync-ds] design system synchronisé → apps/vitrine/design-system (${ENTRIES.join(', ')})`);
