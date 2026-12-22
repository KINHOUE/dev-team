#!/usr/bin/env node
// Synchronise les livrables Média (icônes PWA + visuel de partage) vers apps/web/public.
// Source : assets/media/todo/livrables/ — brief BM-20261222-todo-01 (vidéo).
// Usage  : node scripts/sync-media-assets.mjs   (relancé par `npm run icons:sync`)
//
// Les fichiers source ne sont jamais modifiés. Chaque copie est contrôlée
// (dimensions PNG lues dans l'en-tête IHDR, viewBox du SVG) avant d'être écrite.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = resolve(here, '..');
const srcDir = resolve(webRoot, '../../assets/media/todo/livrables');
const outDir = resolve(webRoot, 'public');

/** @type {{src: string, dest: string, width?: number, height?: number, rgba?: boolean, svgViewBox?: string}[]} */
const ASSETS = [
  {
    src: 'todo_logo_icone-pwa-192_1x1_v01.png',
    dest: 'pwa-192x192.png',
    width: 192,
    height: 192,
    rgba: true,
  },
  {
    src: 'todo_logo_icone-pwa-512_1x1_v01.png',
    dest: 'pwa-512x512.png',
    width: 512,
    height: 512,
    rgba: true,
  },
  {
    src: 'todo_logo_icone-maskable-512_1x1_v01.png',
    dest: 'maskable-512x512.png',
    width: 512,
    height: 512,
  },
  {
    src: 'todo_logo_icone-apple-180_1x1_v01.png',
    dest: 'apple-touch-icon.png',
    width: 180,
    height: 180,
  },
  {
    src: 'todo_visuel_partage-og_-_v01.png',
    dest: 'og-image.png',
    width: 1200,
    height: 630,
  },
  {
    src: 'todo_logo_icone-master_-_v01.svg',
    dest: 'favicon.svg',
    svgViewBox: '0 0 512 512',
  },
];

/** Lit largeur, hauteur et type de couleur (6 = RGBA) dans l'en-tête PNG. */
function readPngHeader(buf) {
  const signature = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== signature) {
    throw new Error('signature PNG invalide');
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf[25];
  return { width, height, colorType, rgba: colorType === 6 };
}

const failures = [];
mkdirSync(outDir, { recursive: true });

for (const asset of ASSETS) {
  const src = resolve(srcDir, asset.src);
  const dest = resolve(outDir, asset.dest);

  if (!existsSync(src)) {
    failures.push(`${asset.src} : absent de ${srcDir}`);
    continue;
  }

  const buf = readFileSync(src);
  try {
    if (asset.svgViewBox) {
      const text = buf.toString('utf8');
      const vb = text.match(/viewBox="([^"]+)"/)?.[1];
      if (vb !== asset.svgViewBox) {
        throw new Error(`viewBox="${vb ?? ''}" (attendu "${asset.svgViewBox}")`);
      }
      if (/<text[\s>]|<image[\s>]/i.test(text)) {
        throw new Error('balise <text> ou <image> interdite dans le SVG');
      }
    } else {
      const header = readPngHeader(buf);
      if (header.width !== asset.width || header.height !== asset.height) {
        throw new Error(
          `${header.width}x${header.height} (attendu ${asset.width}x${asset.height})`,
        );
      }
      if (asset.rgba && !header.rgba) {
        throw new Error(`type de couleur PNG ${header.colorType} (attendu 6 = RGBA)`);
      }
    }

    copyFileSync(src, dest);
    const sha = createHash('sha256').update(buf).digest('hex').slice(0, 12);
    const detail = asset.svgViewBox
      ? `viewBox ${asset.svgViewBox}`
      : `${asset.width}x${asset.height}${asset.rgba ? ' RGBA' : ''}`;
    console.log(
      `OK   ${asset.dest.padEnd(22)} <- ${asset.src.padEnd(42)} ${detail} ${statSync(dest).size} o sha256:${sha}`,
    );
  } catch (err) {
    failures.push(`${asset.src} : ${err instanceof Error ? err.message : String(err)}`);
  }
}

if (failures.length > 0) {
  console.error('\nÉchec de synchronisation :');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`\n${ASSETS.length} fichiers synchronisés vers ${outDir}`);
