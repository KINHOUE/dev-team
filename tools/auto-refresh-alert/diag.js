/**
 * Diagnostic de page — injecté depuis le popup.
 * Rassemble tout ce qu'il faut pour comprendre pourquoi une tâche n'est pas vue
 * ou pourquoi la relance ne part pas : URL, page surveillée, sélecteur, iframes,
 * comptages, dialogues réellement visibles, état de la relance, extrait de texte.
 */
(async () => {
  'use strict';

  const PANEL_ID = 'ara-diag-panel';
  if (document.getElementById(PANEL_ID)) return;

  const DEFAULTS = {
    enabled: false,
    target: '',
    selector: '',
    mode: 'selector',
    text: '',
    intervalSec: 20,
    waitMs: 8,
    autoResume: true,
    idleGuardMs: 20000,
    modalCapMs: 300000,
    watchMaxMs: 600000,
    status: 'idle',
    statusReason: '',
    reloadCount: 0,
    lastReloadAt: 0,
    lastAlertAt: 0,
    lastError: '',
  };

  const count = (selector) => {
    try {
      return document.querySelectorAll(selector).length;
    } catch {
      return -1;
    }
  };

  /** Même règle de visibilité que content.js : une modale masquée ne bloque rien. */
  const isOnScreen = (el) => {
    if (!el || el.isConnected === false) return false;
    try {
      if (el.closest('[id^="ara-"]')) return false;
      if (el.closest('[hidden], [aria-hidden="true"]')) return false;
      const rect = el.getBoundingClientRect();
      if (!rect || rect.width < 2 || rect.height < 2) return false;
      if (rect.bottom <= 0 || rect.right <= 0) return false;
      if (window.innerHeight > 0 && rect.top >= window.innerHeight) return false;
      if (window.innerWidth > 0 && rect.left >= window.innerWidth) return false;
      const style = window.getComputedStyle(el);
      if (!style) return true;
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
      const opacity = style.opacity === '' || style.opacity === undefined ? 1 : Number(style.opacity);
      if (opacity < 0.05) return false;
      return true;
    } catch {
      return false;
    }
  };

  const cfg = await chrome.storage.local.get(DEFAULTS);

  const frameInfo = [...document.querySelectorAll('iframe, frame')].map((frame) => {
    let sameDocument = false;
    try {
      sameDocument = Boolean(frame.contentDocument);
    } catch {
      sameDocument = false;
    }
    try {
      return { src: frame.src || '(sans src)', sameOrigin: sameDocument };
    } catch {
      return { src: '(illisible)', sameOrigin: false };
    }
  });

  const cand = {
    'tr': count('tr'),
    '[role="row"]': count('[role="row"]'),
    '[role="gridcell"]': count('[role="gridcell"]'),
    'li': count('li'),
    'button': count('button'),
    'a': count('a'),
    'input': count('input'),
    '[data-task]': count('[data-task]'),
    '[class*="task"]': count('[class*="task"]'),
    '[class*="tache"]': count('[class*="tache"]'),
    '[class*="document"]': count('[class*="document"]'),
    '[class*="facture"]': count('[class*="facture"]'),
    '[class*="invoice"]': count('[class*="invoice"]'),
  };

  // Lignes de données réelles (même règle que content.js).
  const dataRows = [...document.querySelectorAll('tbody tr, [role="row"]')].filter((row) => {
    if (row.closest('thead')) return false;
    return row.querySelector('td, [role="gridcell"], [role="cell"]') !== null;
  }).length;

  // Dialogues : ce qui est présent dans le DOM, et ce qui est réellement affiché.
  const DIALOG_SELECTORS = [
    '[role="dialog"]:not([hidden])',
    'dialog[open]',
    '.modal.show',
    '.modal.in',
    '.modal-dialog',
    '.cdk-overlay-container .cdk-overlay-pane',
  ];
  const dialogs = DIALOG_SELECTORS.map((selector) => {
    let elements = [];
    try {
      elements = [...document.querySelectorAll(selector)];
    } catch {
      return { selector, count: -1, visible: 0 };
    }
    return { selector, count: elements.length, visible: elements.filter(isOnScreen).length };
  }).filter((item) => item.count > 0);

  const buttons = [...document.querySelectorAll('button, [role="button"], a.button')]
    .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .slice(0, 25);

  // Sélecteurs candidats : AngularJS, tableaux, listes de documents, tâches.
  const SUGGESTIONS = [
    '.document',
    '[ng-repeat*="document"]',
    '[ng-repeat*="task"]',
    '[ng-repeat]',
    'tr[ng-repeat]',
    'tbody tr',
    '[role="row"]',
    '[class*="task"]',
    '[class*="tache"]',
    '[class*="assigned"]',
    '[class*="invoice"]',
    '.list-group-item',
    '[ng-click]',
  ];
  const suggestions = SUGGESTIONS.map((sel) => ({ selector: sel, count: count(sel) }))
    .filter((item) => item.count > 0 && item.count <= 500)
    .sort((a, b) => a.count - b.count)
    .slice(0, 5);

  const text = (document.body?.innerText || '').toLowerCase();
  const states = {
    aucuneDonnee: text.includes('aucune donnée') || text.includes('aucune donnee'),
    aucuneTache: text.includes('aucune tâche') || text.includes('aucune tache'),
    lignes: /\d+\s*lignes?/.test(text),
    chargement: text.includes('chargement') || text.includes('loading'),
  };

  // Pourquoi la relance ne part pas : mêmes règles que le script de page.
  const visibleDialogs = dialogs.filter((item) => item.visible > 0);
  const badgePresent = Boolean(document.getElementById('ara-badge'));
  const reload = {
    status: cfg.status,
    statusReason: cfg.statusReason,
    blocker: visibleDialogs.length ? `dialogue visible : ${visibleDialogs.map((d) => d.selector).join(', ')}` : '',
    badgePresent,
    intervalSec: cfg.intervalSec,
    idleGuardMs: cfg.idleGuardMs,
    modalCapMs: cfg.modalCapMs,
    watchMaxMs: cfg.watchMaxMs,
    reloadCount: cfg.reloadCount,
    lastReloadAt: cfg.lastReloadAt ? new Date(cfg.lastReloadAt).toISOString() : '',
    lastAlertAt: cfg.lastAlertAt ? new Date(cfg.lastAlertAt).toISOString() : '',
    lastError: cfg.lastError,
    msSinceReload: cfg.lastReloadAt ? Date.now() - cfg.lastReloadAt : null,
  };

  if (cfg.mode === 'absent' && !(cfg.text || '').trim()) {
    cfg.warning = "Mode « liste vide » actif mais le message à surveiller est vide : la détection ne peut pas fonctionner.";
  }

  const diag = {
    states,
    framework: window.angular ? 'AngularJS' : window.React ? 'React' : 'inconnu',
    route: location.hash || '',
    suggestions,
    at: new Date().toISOString(),
    url: location.href,
    title: document.title,
    inIframe: window.top !== window,
    frames: frameInfo,
    config: cfg,
    selectorCount: cfg.selector ? count(cfg.selector) : -1,
    dataRows,
    dialogs,
    reload,
    candidates: Object.fromEntries(Object.entries(cand).filter(([, value]) => value > 0)),
    buttons,
    textSample: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 900),
  };

  // Chaque cadre écrit sa propre entrée : le cadre principal ne peut pas toujours
  // lire les iframes, et l'injection a lieu dans tous les cadres à la fois.
  const frameKey = `lastDiag:${window.top === window ? 'top' : 'frame'}:${location.href}`;
  const existing = await chrome.storage.local.get(null);
  const stale = Object.keys(existing || {}).filter((key) => {
    if (!key.startsWith('lastDiag:')) return false;
    const previous = existing[key];
    return !previous?.at || Date.now() - new Date(previous.at).getTime() > 10 * 60 * 1000;
  });
  if (stale.length) chrome.storage.local.remove(stale);
  await chrome.storage.local.set({ [frameKey]: diag });

  // Un panneau par page : inutile (et illisible) dans chaque cadre interne.
  if (window.top !== window) return;

  /* ------------------------------------------------------------- panneau --- */

  const panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.style.cssText = [
    'position:fixed', 'top:16px', 'right:16px', 'z-index:2147483647', 'width:440px', 'max-height:80vh',
    'overflow:auto', 'background:#15161a', 'color:#f4f4f5', 'font:12px/1.45 ui-monospace,Consolas,monospace',
    'border:1px solid #2f3138', 'border-radius:12px', 'box-shadow:0 20px 50px rgba(0,0,0,.5)', 'padding:14px',
  ].join(';');

  const json = JSON.stringify(diag, null, 1);
  const okColor = (value) => (value ? '#22c55e' : '#f87171');
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
      <b style="font:600 13px system-ui">Diagnostic de la page</b>
      <span>
        <button id="ara-diag-copy" style="all:unset;cursor:pointer;background:#4f46e5;color:#fff;padding:4px 9px;border-radius:7px;font:12px system-ui">Copier</button>
        <button id="ara-diag-close" style="all:unset;cursor:pointer;padding:4px 8px;color:#a1a1aa;font:12px system-ui">✕</button>
      </span>
    </div>
    <div style="color:#a1a1aa;margin-bottom:6px">
      sélecteur : <b style="color:${okColor(diag.selectorCount > 0)}">${diag.selectorCount}</b>
      élément(s) · lignes : <b style="color:${okColor(dataRows > 0)}">${dataRows}</b>
      · iframes : <b>${frameInfo.length}</b> · ${diag.framework}
    </div>
    <div style="color:#a1a1aa;margin-bottom:8px">
      relance : <b style="color:${okColor(badgePresent)}">${badgePresent ? 'active sur cette page' : 'script absent'}</b>
      · dialogues visibles : <b style="color:${okColor(visibleDialogs.length === 0)}">${visibleDialogs.length}</b>
      ${reload.lastReloadAt ? ` · dernier rechargement : ${new Date(cfg.lastReloadAt).toLocaleTimeString('fr-FR')}` : ''}
      ${reload.statusReason ? `<br>réserve : ${reload.statusReason}` : ''}
    </div>
    ${
      suggestions.length
        ? `<div style="margin-bottom:8px;color:#a1a1aa">suggestions (choisir dans le popup) :<br>` +
          suggestions.map((item) => `<code style="color:#a5b4fc">${item.selector}</code> → ${item.count}`).join('<br>') +
          `</div>`
        : ''
    }
    <pre id="ara-diag-json" style="white-space:pre-wrap;word-break:break-word;margin:0;color:#d4d4d8">${json.replace(/</g, '&lt;')}</pre>
  `;
  document.documentElement.appendChild(panel);

  panel.querySelector('#ara-diag-close').onclick = () => panel.remove();
  panel.querySelector('#ara-diag-copy').onclick = async () => {
    const button = panel.querySelector('#ara-diag-copy');
    try {
      await navigator.clipboard.writeText(json);
      button.textContent = 'Copié ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(panel.querySelector('#ara-diag-json'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Ctrl+C';
    }
    setTimeout(() => (button.textContent = 'Copier'), 2500);
  };
})();
