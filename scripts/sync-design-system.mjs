#!/usr/bin/env node
/**
 * Synchronise le paquet packages/design-system vers la copie consommée par le
 * web (apps/web/design-system) : Vercel déploie apps/web seul et n'envoie pas
 * packages/. Sans cette synchro, le web peut compiler contre une copie périmée.
 *
 * Appelé automatiquement par `predev` et `prebuild` de apps/web.
 */
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const source = join(repoRoot, 'packages', 'design-system');
const target = join(repoRoot, 'apps', 'web', 'design-system');

/** Fichiers/dossiers copiés — liste volontairement explicite. */
const ENTRIES = ['src', 'tailwind.config.ts'];

if (!existsSync(source)) {
  console.error(`[sync-ds] source introuvable : ${source}`);
  process.exit(1);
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

console.log(`[sync-ds] design system synchronisé → apps/web/design-system (${ENTRIES.join(', ')})`);
