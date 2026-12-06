/**
 * Diagnostic de page — injecté depuis le popup.
 * Rassemble tout ce qu'il faut pour comprendre pourquoi une tâche n'est pas vue :
 * URL, page surveillée, sélecteur, iframes, comptages, extrait de texte.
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
  };

  const count = (selector) => {
    try {
      return document.querySelectorAll(selector).length;
    } catch {
      return -1;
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
    'tr[ng-repeat]',
    'tbody tr',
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
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
      <b style="font:600 13px system-ui">Diagnostic de la page</b>
      <span>
        <button id="ara-diag-copy" style="all:unset;cursor:pointer;background:#4f46e5;color:#fff;padding:4px 9px;border-radius:7px;font:12px system-ui">Copier</button>
        <button id="ara-diag-close" style="all:unset;cursor:pointer;padding:4px 8px;color:#a1a1aa;font:12px system-ui">✕</button>
      </span>
    </div>
    <div style="color:#a1a1aa;margin-bottom:8px">
      sélecteur : <b style="color:${diag.selectorCount > 0 ? '#22c55e' : '#f87171'}">${diag.selectorCount}</b>
      élément(s) · iframes : <b>${frameInfo.length}</b> · ${diag.framework}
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
