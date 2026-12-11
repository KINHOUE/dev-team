/**
 * Lance les scénarios du banc d'essai et vérifie les attendus.
 * usage: npm test   (après npm install)
 */
const { execFileSync } = require('child_process');
const path = require('path');

const here = __dirname;
const content = path.join(here, '..', 'content.js');
const diag = path.join(here, '..', 'diag.js');

const scenario = (file, name, seconds, env = {}) => {
  const out = execFileSync(process.execPath, [path.join(here, 'harness.js'), file, name, String(seconds * 1000)], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
  });
  return JSON.parse(out);
};

const diagRun = () => {
  const out = execFileSync(process.execPath, [path.join(here, 'diag-harness.js'), diag], { encoding: 'utf8' });
  return JSON.parse(out);
};

const checks = [];
const check = (label, ok, detail) => {
  checks.push({ label, ok, detail });
  console.log(`${ok ? '✓' : '✗'} ${label}${ok ? '' : ` — ${detail}`}`);
};

// 1. Cas signalé (modales AngularJS masquées dans le DOM) : la page doit se recharger.
const cal = scenario(content, 'empty-modals', 10);
check(
  'liste vide + modales masquées : la page se recharge',
  cal.reloads >= 1,
  `reloads=${cal.reloads}`,
);
check(
  'premier rechargement au niveau de l’intervalle (≤ 6 s)',
  cal.firstReloadAfterMs !== null && cal.firstReloadAfterMs <= 6000,
  `firstReload=${cal.firstReloadAfterMs}`,
);
check('aucune erreur JS remontée', !cal.lastError && cal.jsErrors.length === 0, JSON.stringify(cal.jsErrors));

// 2. Liste vide classique.
const plain = scenario(content, 'empty', 7);
check('liste vide sans modale : rechargement', plain.reloads >= 1, `reloads=${plain.reloads}`);

// 3. Modale réellement ouverte : protection, puis plafond (après un silence).
const capped = scenario(content, 'modal-open', 13, { MODAL_CAP: '6000' });
check(
  'modale ouverte : rechargement différé jusqu’au plafond',
  capped.reloads === 1 && capped.firstReloadAfterMs >= 8000,
  `reloads=${capped.reloads} firstReload=${capped.firstReloadAfterMs}`,
);

// 4. Modale réellement ouverte, plafond long : on ne recharge pas sous les doigts.
const protectedRun = scenario(content, 'modal-open', 10, { MODAL_CAP: '300000' });
check('modale ouverte : aucune saisie perdu (0 rechargement)', protectedRun.reloads === 0, `reloads=${protectedRun.reloads}`);

// 4bis. L'utilisateur travaille (activité continue) : plafond atteint, aucun rechargement.
const busyModal = scenario(content, 'modal-open', 12, { MODAL_CAP: '6000', ACTIVE: '1' });
check(
  'plafond atteint mais utilisateur actif : pas de rechargement',
  busyModal.reloads === 0,
  `reloads=${busyModal.reloads}`,
);

// 4ter. Liste vide mais l'utilisateur agit : la relance attend le calme.
const busyList = scenario(content, 'empty-modals', 12, { ACTIVE: '1' });
check('liste vide + activité continue : pas de rechargement', busyList.reloads === 0, `reloads=${busyList.reloads}`);

// 5. Tâche présente : alerte, pas de rechargement.
const task = scenario(content, 'task', 6);
check('tâche détectée : alerte sans rechargement', task.reloads === 0 && task.lastStatus?.state === 'alert', JSON.stringify(task.lastStatus));

// 5bis. Tâche LONGUE en cours de traitement : l'utilisateur travaille, aucun rechargement.
const longTask = scenario(content, 'working', 18, { WATCH_MAX: '6000', ACTIVE: '1' });
check(
  'tâche longue en cours : aucun rechargement pendant le travail',
  longTask.reloads === 0,
  `reloads=${longTask.reloads}`,
);

// 5ter. Même écran mais utilisateur absent (page figée) : la relance repart.
const stuckTask = scenario(content, 'working', 16, { WATCH_MAX: '6000' });
check('écran figé sans activité : la relance repart', stuckTask.reloads === 1, `reloads=${stuckTask.reloads}`);

// 6. Diagnostic : panneau rendu et blocage identifié.
const d = diagRun();
check('diagnostic : panneau rendu', d.panelRendered === true, 'panneau absent');
check(
  'diagnostic : dialogue visible identifié',
  Array.isArray(d.dialogs) && d.dialogs.some((item) => item.visible === 1),
  JSON.stringify(d.dialogs),
);


const failed = checks.filter((item) => !item.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} vérifications passées`);
process.exit(failed.length ? 1 : 0);
