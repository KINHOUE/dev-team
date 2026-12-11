/**
 * Banc d'essai de content.js dans jsdom.
 * Reproduit la page Conciliator « liste vide » (gabarits de modales AngularJS
 * présents dans le DOM) et compte les rechargements réellement demandés.
 *
 * usage: node harness2.js <content.js> <scenario> [ms]
 *   empty                : liste vide, aucune modale dans le DOM
 *   empty-modals         : liste vide + 5 modales masquées (cas Conciliator)
 *   modal-open           : liste vide + une modale réellement ouverte
 *   task                 : une ligne de tâche affichée
 * env: CAP (maxSuspendMs), INTERVAL (intervalSec), GUARD (idleGuardMs)
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const src = fs.readFileSync(process.argv[2], 'utf8');
const scenario = process.argv[3] || 'empty-modals';
const duration = Number(process.argv[4] || 12000);

const modal = (open = false) =>
  `<div class="modal${open ? ' open' : ''}" ${open ? '' : 'aria-hidden="true"'}>` +
  `<div class="modal-dialog"><div class="modal-content"><button>OK</button><button>Annuler</button></div></div></div>`;

const rows = `<tbody><tr ng-repeat="task in tasks"><td>Ange ADJAKPA</td><td>Facture 2024-09</td><td>En attente</td></tr></tbody>`;
const hasTask = scenario === 'task' || scenario === 'working';
const showEmpty = !hasTask;

const html = `<!doctype html><html><head><title>Tâches - Assignées</title></head><body>
  <div class="tabs">Tâches En attente Assignées Terminées</div>
  <div class="toolbar"><button>Filtres</button><button>Afficher/Masquer colonnes</button><button>Exporter</button></div>
  ${showEmpty ? '<div class="empty-state">Aucune donnée</div>' : ''}
  <table><thead><tr><th>Utilisateur</th><th>Nom</th><th>Statut</th></tr></thead>
  ${hasTask ? rows : '<tbody></tbody>'}</table>
  ${scenario === 'empty-modals' ? [0, 1, 2, 3, 4].map(() => modal(false)).join('') : ''}
  ${scenario === 'modal-open' ? modal(true) + modal(false) : ''}
</body></html>`;

const virtualConsole = new VirtualConsole();
const navigations = [];
const jsErrors = [];
virtualConsole.on('jsdomError', (error) => {
  const message = String(error && error.message);
  if (message.includes('Not implemented: navigation')) navigations.push(Date.now());
  else jsErrors.push(message);
});
virtualConsole.on('warn', (m) => jsErrors.push('warn: ' + m));

const dom = new JSDOM(html, {
  url: 'https://app-factory.conciliator.ai/#/reader/tasks/assigned',
  runScripts: 'outside-only',
  virtualConsole,
  pretendToBeVisual: true,
});

const { window } = dom;
const { document } = window;

// jsdom ne calcule pas de mise en page : on simule des rectangles crédibles pour
// que les contrôles de visibilité (modale ouverte / hors écran) soient réels.
window.Element.prototype.getBoundingClientRect = function () {
  let rect;
  if (this.classList && this.classList.contains('modal')) {
    rect = this.classList.contains('open')
      ? { x: 100, y: 100, width: 400, height: 300, top: 100, left: 100, right: 500, bottom: 400 }
      : { x: -9999, y: 0, width: 400, height: 300, top: -300, left: -9999, right: -9599, bottom: -1 };
  } else if (this === document.documentElement || this === document.body) {
    rect = { x: 0, y: 0, width: 1280, height: 800, top: 0, left: 0, right: 1280, bottom: 800 };
  } else {
    rect = { x: 10, y: 10, width: 120, height: 24, top: 10, left: 10, right: 130, bottom: 34 };
  }
  return { ...rect, toJSON: () => rect };
};

// innerText n'existe pas dans jsdom : équivalent suffisant pour les tests.
Object.defineProperty(window.HTMLElement.prototype, 'innerText', {
  configurable: true,
  get() {
    return this.textContent || '';
  },
});

const store = {
  enabled: true,
  target: 'https://app-factory.conciliator.ai',
  selector: '',
  mode: 'absent',
  text: 'Aucune donnée',
  intervalSec: Number(process.env.INTERVAL || 3),
  waitMs: 1,
  autoResume: true,
  idleGuardMs: Number(process.env.GUARD || 20000),
  modalCapMs: Number(process.env.MODAL_CAP || 300000),
  watchMaxMs: Number(process.env.WATCH_MAX || 600000),
  bannerMs: 0,
  sound: 'chime',
  volume: 0.8,
  reloadCount: 0,
};
const statuses = [];
const local = {
  get(defaults, cb) {
    const out = {};
    if (defaults === null || defaults === undefined) Object.assign(out, store);
    else if (typeof defaults === 'string' || Array.isArray(defaults)) {
      for (const key of [].concat(defaults)) out[key] = key in store ? store[key] : undefined;
    } else {
      for (const key of Object.keys(defaults)) out[key] = key in store ? store[key] : defaults[key];
    }
    if (typeof cb === 'function') setTimeout(() => cb(out), 0);
    return Promise.resolve(out);
  },
  set(patch, cb) {
    Object.assign(store, patch);
    if (typeof cb === 'function') setTimeout(cb, 0);
    return Promise.resolve();
  },
  remove(keys, cb) {
    for (const key of [].concat(keys)) delete store[key];
    if (typeof cb === 'function') setTimeout(cb, 0);
    return Promise.resolve();
  },
};
window.chrome = {
  storage: { local },
  runtime: {
    sendMessage(message, cb) {
      statuses.push(message);
      if (typeof cb === 'function') setTimeout(() => cb({ ok: true }), 0);
      return Promise.resolve({ ok: true });
    },
    lastError: undefined,
  },
};

const start = Date.now();
window.eval(src);

// Scénario « tâche en cours de traitement » : l'alerte a eu lieu, puis la liste
// laisse place à un écran de travail (ni message d'absence, ni ligne de données).
if (scenario === 'working') {
  setTimeout(() => {
    document.querySelectorAll('tbody tr').forEach((row) => row.remove());
    const panel = document.createElement('div');
    panel.className = 'task-detail';
    panel.textContent = 'Détail de la tâche — traitement en cours';
    document.body.appendChild(panel);
  }, 3000);
}

// Simule un utilisateur qui travaille : événements réels sur la page.
if (process.env.ACTIVE === '1') {
  setInterval(() => {
    window.dispatchEvent(new window.Event('pointerdown'));
    window.dispatchEvent(new window.Event('keydown'));
  }, 2000);
}

setTimeout(() => {
  const badge = document.getElementById('ara-badge');
  console.log(
    JSON.stringify(
      {
        scenario,
        durationMs: duration,
        reloads: navigations.length,
        firstReloadAfterMs: navigations.length ? navigations[0] - start : null,
        reloadCount: store.reloadCount,
        lastStatus: statuses.length ? statuses[statuses.length - 1] : null,
        statuses: statuses.map((s) => s.state || s.type).slice(0, 8),
        lastError: store.lastError || '',
        lastReloadAt: store.lastReloadAt || 0,
        badge: badge ? (badge.firstElementChild || {}).textContent || '' : '(aucune)',
        jsErrors: jsErrors.slice(0, 4),
      },
      null,
      1,
    ),
  );
  window.close();
  process.exit(0);
}, duration);
