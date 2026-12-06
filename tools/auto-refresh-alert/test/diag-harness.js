/**
 * Vérifie que diag.js s'exécute sans erreur et produit un diagnostic exploitable
 * (blocage, dialogues, lignes) sur une réplique de la page Conciliator.
 *
 * usage: node diag-harness.js <diag.js>
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const src = fs.readFileSync(process.argv[2], 'utf8');

const modal = (open) =>
  `<div class="modal${open ? ' open' : ''}"${open ? '' : ' aria-hidden="true"'}><div class="modal-dialog">` +
  `<button>OK</button><button>Annuler</button></div></div>`;

const html = `<!doctype html><html><head><title>Tâches - Assignées</title></head><body>
<div class="tabs">Tâches En attente Assignées Terminées</div>
<div class="empty-state">Aucune donnée</div>
<table><thead><tr><th>Utilisateur</th></tr></thead><tbody></tbody></table>
${[0, 1, 2, 3, 4].map(() => modal(false)).join('')}
${modal(true)}
</body></html>`;

const virtualConsole = new VirtualConsole();
const errors = [];
virtualConsole.on('jsdomError', (error) => errors.push(String(error && error.message)));

const dom = new JSDOM(html, {
  url: 'https://app-factory.conciliator.ai/#/reader/tasks/assigned',
  runScripts: 'outside-only',
  virtualConsole,
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;

window.Element.prototype.getBoundingClientRect = function () {
  let rect;
  if (this.classList && this.classList.contains('modal')) {
    rect = this.classList.contains('open')
      ? { x: 100, y: 100, width: 400, height: 300, top: 100, left: 100, right: 500, bottom: 400 }
      : { x: -9999, y: 0, width: 400, height: 300, top: -300, left: -9999, right: -9599, bottom: -1 };
  } else {
    rect = { x: 0, y: 0, width: 1280, height: 800, top: 0, left: 0, right: 1280, bottom: 800 };
  }
  return { ...rect, toJSON: () => rect };
};

Object.defineProperty(window.HTMLElement.prototype, 'innerText', {
  configurable: true,
  get() {
    return this.textContent || '';
  },
});

const store = {
  enabled: true,
  target: 'https://app-factory.conciliator.ai',
  mode: 'absent',
  text: 'Aucune donnée',
  intervalSec: 4,
  idleGuardMs: 20000,
  maxSuspendMs: 120000,
  status: 'waiting',
  statusReason: '',
  reloadCount: 7,
  lastReloadAt: Date.now() - 30000,
  lastAlertAt: 0,
  lastError: '',
  'lastDiag:top:x': { at: '2020-01-01T00:00:00.000Z' },
};
window.chrome = {
  storage: {
    local: {
      get(defaults, cb) {
        const out = defaults === null || defaults === undefined ? { ...store } : {};
        if (defaults && typeof defaults === 'object') {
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
    },
  },
  runtime: { sendMessage: () => Promise.resolve({ ok: true }), lastError: undefined },
};

window.eval(src);

setTimeout(() => {
  const panel = document.getElementById('ara-diag-panel');
  const saved = Object.entries(store).find(([key]) => key.startsWith('lastDiag:top:'));
  const diag = saved ? saved[1] : null;
  console.log(
    JSON.stringify(
      {
        panelRendered: Boolean(panel),
        panelText: panel ? panel.textContent.replace(/\s+/g, ' ').slice(0, 260) : '',
        savedKey: saved ? saved[0] : null,
        dataRows: diag?.dataRows,
        dialogs: diag?.dialogs,
        blocker: diag?.reload?.blocker,
        reloadCount: diag?.reload?.reloadCount,
        states: diag?.states,
        jsErrors: errors.slice(0, 3),
      },
      null,
      1,
    ),
  );
  window.close();
  process.exit(0);
}, 1200);
