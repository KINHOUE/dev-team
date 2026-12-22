#!/usr/bin/env node
/**
 * verify-brief.mjs — contrôle la checklist §4 de docs/brief-media.md sur un brief.
 *
 * Usage :
 *   node assets/media/_commun/scripts/verify-brief.mjs assets/media/<projet>/briefs/<fichier>.md
 *
 * Vérifie : champs d'en-tête obligatoires, sections 1 à 10, tableau §4
 * (colonnes + agent ∈ {video, marketing}), noms de fichiers attendus (convention §5),
 * existence des assets cités au §7, budget, critères d'acceptation.
 * Sortie 0 = recevable, 1 = manques (listés).
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..', '..');
const AGENTS = new Set(['video', 'marketing']);

const file = process.argv[2];
if (!file) {
  console.error('Usage : node verify-brief.mjs <chemin-du-brief.md>');
  process.exit(2);
}
const abs = path.resolve(process.cwd(), file);
if (!existsSync(abs)) {
  console.error(`Fichier introuvable : ${abs}`);
  process.exit(2);
}
const md = readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
const errors = [];
const warnings = [];

/** Contenu d'une section « ## N. » jusqu'au prochain titre « ## ». */
function section(n) {
  const start = md.search(new RegExp(`^## ${n}\\.[^\\n]*\\n`, 'm'));
  if (start < 0) return null;
  const bodyStart = md.indexOf('\n', start) + 1;
  const rest = md.slice(bodyStart);
  const next = rest.search(/^## /m);
  return next < 0 ? rest : rest.slice(0, next);
}

// --- en-tête
const header = md.split('\n').slice(0, 20).join('\n');
for (const [label, re] of [
  ['ID', /\*\*ID\*\*\s*:\s*BM-\d{8}-[a-z0-9]+-\d{2}/],
  ['Demandeur', /\*\*Demandeur\*\*\s*:\s*\S/],
  ['Échéance', /\*\*Échéance\*\*\s*:\s*\S/],
]) {
  if (!re.test(header)) errors.push(`en-tête : champ « ${label} » absent ou mal formé`);
}
const idMatch = md.match(/\*\*ID\*\*\s*:\s*BM-\d{8}-([a-z0-9]+)-\d{2}/);
const projetMatch = md.match(/\*\*Projet\*\*\s*:\s*([a-z0-9-]+)/);
const projet = projetMatch?.[1] ?? idMatch?.[1] ?? null;
if (!projetMatch) {
  warnings.push('en-tête : champ « Projet » absent (déduit de l\'ID / du chemin — obligatoire depuis la v2 de la doc)');
}
if (!/\*\*Origine/i.test(header)) {
  warnings.push('en-tête : champ « Origine (carte Dev) » absent (obligatoire depuis la v2 de la doc)');
}
if (projet && !new RegExp(`assets/media/${projet}/briefs/`).test(abs.replace(/\\/g, '/'))) {
  errors.push(`chemin : le brief doit être dans assets/media/${projet}/briefs/`);
}

// --- sections 1 à 10
for (let i = 1; i <= 10; i++) {
  if (section(i) === null) errors.push(`section ${i} absente`);
}

// --- tableau §4
const sec4 = section(4) ?? '';
const rows = sec4.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l));
if (rows.length === 0) errors.push('§4 : aucune ligne de livrable dans le tableau');
for (const row of rows) {
  const cells = row.split('|').slice(1, -1).map((c) => c.trim());
  if (cells.length < 5) {
    errors.push(`§4 : ligne incomplète (${cells.length} colonnes < 5) : ${row.slice(0, 60)}…`);
    continue;
  }
  const agent = cells[cells.length - 1].replace(/`/g, '');
  if (!AGENTS.has(agent)) errors.push(`§4 ligne ${cells[0]} : agent « ${agent} » invalide (video | marketing)`);
  if (!cells[2]) errors.push(`§4 ligne ${cells[0]} : format / dimensions vide`);
  if (!cells[3]) warnings.push(`§4 ligne ${cells[0]} : « Durée / longueur » vide (mettre — si sans objet)`);
}

// --- noms de fichiers attendus (convention §5)
const names = [...sec4.matchAll(/`([^`\s]+\.(?:md|png|svg|mp4|gif|jpg|webm))`/gi)].map((m) => m[1]);
const nameRe = /^[a-z0-9]+_[a-z]+_[a-z0-9-]+_[a-z0-9x-]+_v\d{2}\.[a-z0-9]+$/;
for (const n of names) {
  if (!nameRe.test(n)) errors.push(`nommage §5 : « ${n} » ne respecte pas <projet>_<type>_<sujet>_<format>_v<NN>.<ext>`);
  if (projet && !n.startsWith(projet + '_')) errors.push(`nommage §5 : « ${n} » ne commence pas par ${projet}_`);
}

// --- assets cités (§7)
const sec7 = section(7) ?? '';
const cited = [...sec7.matchAll(/`([^`\s]+)`/g)].map((m) => m[1])
  .filter((p) => (p.startsWith('assets/') || p.startsWith('packages/') || p.startsWith('apps/')) && !p.includes('...'));
for (const p of cited) {
  if (!existsSync(path.join(repoRoot, p))) errors.push(`§7 : asset cité introuvable : ${p}`);
}
if (cited.length === 0) warnings.push('§7 : aucun chemin d\'asset vérifiable cité');

// --- budget
const sec9 = section(9) ?? '';
if (!/\d/.test(sec9)) errors.push('§9 : budget non renseigné');

// --- critères
const sec10 = section(10) ?? '';
const crit = (sec10.match(/^\s*\d+\.\s+\S/gm) ?? []).length;
if (crit < 3) errors.push(`§10 : ${crit} critère(s) numéroté(s) (< 3)`);

// --- rapport
console.log(`Brief : ${path.relative(repoRoot, abs).replace(/\\/g, '/')}`);
console.log(`  projet=${projet ?? '?'}  livrables=${rows.length}  noms=${names.length}  assets=${cited.length}  critères=${crit}`);
for (const w of warnings) console.log(`  AVERTISSEMENT  ${w}`);
if (errors.length) {
  console.log(`  NON RECEVABLE — ${errors.length} manque(s) :`);
  for (const e of errors) console.log(`    - ${e}`);
  process.exit(1);
}
console.log('  RECEVABLE (checklist §4)');
