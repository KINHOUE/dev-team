#!/usr/bin/env node
/**
 * export-tokens.mjs — exporte les tokens résolus du design system vers
 * assets/media/_commun/tokens.json (source JSON pour video / marketing).
 *
 * Les tokens du design system ne sont définis qu'en TypeScript
 * (packages/design-system). Ce script lit ces sources via esbuild (bundling
 * en mémoire, aucun fichier compilé écrit), résout chaque thème préréglé avec
 * `resolveTheme()` et écrit un JSON versionné.
 *
 * Usage (depuis n'importe où) :
 *   node assets/media/_commun/scripts/export-tokens.mjs
 *
 * Dépendance : esbuild (déjà présent dans apps/web/node_modules ; sinon
 * `npm i -D esbuild` à la racine). Lecture seule : ne modifie rien dans
 * packages/.
 */
import { writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..', '..');
const outFile = path.resolve(here, '..', 'tokens.json');

function loadEsbuild() {
  const candidates = [
    path.join(repoRoot, 'apps', 'web', 'node_modules', 'esbuild'),
    path.join(repoRoot, 'node_modules', 'esbuild'),
  ];
  for (const dir of candidates) {
    if (existsSync(dir)) {
      return createRequire(import.meta.url)(dir);
    }
  }
  throw new Error('esbuild introuvable (attendu dans apps/web/node_modules ou node_modules).');
}

const esbuild = loadEsbuild();

const entry = `
export { resolveTheme } from './packages/design-system/src/theme/build.ts';
export { presets } from './packages/design-system/src/theme/presets.ts';
`;

const result = await esbuild.build({
  stdin: { contents: entry, resolveDir: repoRoot, loader: 'ts' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'silent',
});
const code = result.outputFiles[0].text;
const mod = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const themes = {};
for (const name of Object.keys(mod.presets)) {
  const r = mod.resolveTheme(name);
  themes[name] = { mode: r.mode, accent: mod.presets[name].accent, tokens: r.tokens };
}

const payload = {
  proj: 'dev-team',
  source: 'packages/design-system/src/theme (resolveTheme)',
  generator: 'node assets/media/_commun/scripts/export-tokens.mjs',
  note: 'Fichier généré — ne pas éditer à la main. Regénérer après tout changement de token.',
  themes,
};

writeFileSync(outFile, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`tokens.json écrit : ${outFile}`);
console.log(`thèmes : ${Object.keys(themes).join(', ')}`);
console.log(`dark.accent = ${themes.dark?.tokens?.accent} ; dark.accentHover = ${themes.dark?.tokens?.accentHover}`);
