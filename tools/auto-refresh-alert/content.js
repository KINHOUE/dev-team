/**
 * Relance auto — script de page.
 *
 * Cycle : la page se recharge à intervalle régulier tant qu'aucune tâche n'est
 * détectée. Dès qu'une tâche apparaît : bannière + son + notification, et la
 * relance s'arrête. La détection se fait par sélecteur CSS ou par texte.
 */
(() => {
  'use strict';

  const DEFAULTS = {
    enabled: false,
    intervalSec: 20,
    waitMs: 8, // secondes
    mode: 'selector',
    selector: '',
    text: '',
    target: '',
    sound: 'chime',
    volume: 0.8,
    /** Reprendre la relance tout seul quand la tâche a disparu. */
    autoResume: true,
    /** Fréquence de surveillance de la page après une alerte (ms). */
    resumePollMs: 2000,
    /** Relevés consécutifs sans tâche avant de considérer qu'elle est terminée. */
    resumeMisses: 3,
    /** Recharger la page dès que la tâche est terminée (sinon attendre l'intervalle). */
    reloadOnResume: true,
    /** Bannière de détection : -1 permanente, 0 aucune, sinon durée en ms. */
    bannerMs: 5000,
    /** Ne jamais recharger si la page a reçu une interaction dans ce délai (ms). */
    idleGuardMs: 20000,
  };

  const FLAG = 'ara:alertedAt';
  const IS_TOP = (() => {
    try {
      return window.top === window;
    } catch {
      return true;
    }
  })();

  /* ------------------------------------------------------ garde d'activité --- */

  let lastActivityAt = Date.now();
  let frameActivityAt = 0;

  const markActivity = () => {
    lastActivityAt = Date.now();
  };
  if (IS_TOP) {
    for (const eventName of ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart', 'scroll']) {
      window.addEventListener(eventName, markActivity, { capture: true, passive: true });
    }
  }

  /** Un dialogue ouvert ou une action récente : on ne recharge pas. */
  function canReloadNow(cfg) {
    const guard = Math.max(0, Number(cfg.idleGuardMs) || 0);
    if (guard === 0) return true;
    const lastTouch = Math.max(lastActivityAt, frameActivityAt);
    if (Date.now() - lastTouch < guard) return false;
    // Fenêtre modale ou panneau de saisie ouvert dans la page.
    const blocker = document.querySelector(
      '[role="dialog"]:not([hidden]), dialog[open], .modal.show, .modal.in, .modal-dialog, .cdk-overlay-container .cdk-overlay-pane',
    );
    if (blocker) return false;
    return true;
  }

  /** Rapport de la dernière iframe : la tâche peut vivre dans un cadre interne. */
  let lastFrameReport = { at: 0, has: false, excerpt: '' };
  if (IS_TOP) {
    window.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || data.__araFrame !== true) return;
      lastFrameReport = { at: Date.now(), has: Boolean(data.has), excerpt: data.excerpt || '' };
      if (Number(data.activityAt)) frameActivityAt = Number(data.activityAt);
    });
  }
  const LAST_TEXT = 'ara:lastAlertText';
  /** Route (ancre) où la tâche a été vue : on ne conclut rien depuis une autre vue. */
  let taskRoute = null;
  /** Une seule boucle de surveillance à la fois. */
  let watching = false;
  const BANNER_ID = 'ara-banner';
  let currentBannerMs = 5000; // mis à jour à chaque lecture de configuration
  const BADGE_ID = 'ara-badge';
  const ALERT_MEMORY_MS = 10 * 60 * 1000;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const getConfig = () =>
    new Promise((resolve) =>
      chrome.storage.local.get(DEFAULTS, (cfg) => {
        currentBannerMs = Number.isFinite(Number(cfg.bannerMs)) ? Number(cfg.bannerMs) : 5000;
        resolve(cfg);
      }),
    );

  /** Prévient le service worker pour l'icône (badge) et le popup (statut live). */
  function sendStatus(state, extra = {}) {
    try {
      chrome.runtime.sendMessage({ type: 'ARA_STATUS', state, ...extra });
    } catch {
      /* extension rechargée : on ignore */
    }
  }

  /** La page courante est-elle celle que l'utilisateur a configurée ? */
  /**
   * Vue courante : ancre (#/route des SPA AngularJS) + chemin.
   * Deux vues sont identiques si les ancres correspondent — ou, à défaut d'ancre
   * au moment de la détection, si les chemins correspondent.
   */
  const routeInfo = () => ({
    hash: location.hash && location.hash.length > 1 ? location.hash : '',
    path: location.pathname + location.search,
  });

  function sameRoute(reference) {
    if (!reference) return true;
    const now = routeInfo();
    if (reference.hash && now.hash) return reference.hash === now.hash;
    return reference.path === now.path;
  }

  /** URL sans ancre : les applications AngularJS change de « page » via #/route. */
  const stripHash = (value) => String(value || '').split('#')[0];

  function matchesTarget(cfg) {
    if (!cfg.target) return false; // rien de configuré : on ne fait rien
    const here = location.origin + location.pathname;
    const target = stripHash(cfg.target);
    if (here.startsWith(target)) return true;
    // Même origine = même application (sous-pages, routes SPA #/, iframes internes).
    try {
      return new URL(target).origin === location.origin;
    } catch {
      return false;
    }
  }

  /** Cherche une tâche visible selon la configuration. */
  /**
   * Nombre de lignes de données réelles : une ligne doit contenir des cellules.
   * Cela exclut les lignes d'en-tête, les gabarits ng-repeat vides et les
   * tableaux techniques présents dans la page.
   */
  function countDataRows() {
    const rows = [...document.querySelectorAll('tbody tr, [role="row"]')].filter((row) => {
      if (row.closest('thead')) return false;
      return row.querySelector('td, [role="gridcell"], [role="cell"]') !== null;
    });
    return rows.length;
  }

  /** Extrait lisible de la première ligne de données (pour la bannière). */
  function firstRowExcerpt() {
    const rows = [...document.querySelectorAll('tbody tr, [role="row"]')].filter((row) => {
      if (row.closest('thead')) return false;
      return row.querySelector('td, [role="gridcell"], [role="cell"]') !== null;
    });
    const row = rows[0];
    if (!row) return '';
    return (row.innerText || row.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 140);
  }

  function findTask(cfg) {
    // Mode « liste vide » : la tâche est là dès que le message d'absence disparaît.
    if (cfg.mode === 'absent') {
      const emptyLabel = (cfg.text || '').trim();
      if (!emptyLabel) return null;
      const haystack = document.body ? document.body.innerText || '' : '';
      const emptyVisible = haystack.toLowerCase().includes(emptyLabel.toLowerCase());
      if (emptyVisible) return null;
      // Aucune ligne de données = on ne conclut rien (chargement, filtre ouvert,
      // mauvais onglet). Une tâche, c'est une ligne réelle dans le tableau.
      if (countDataRows() === 0) return null;
      return { mode: 'absent', label: `sans « ${emptyLabel} »`, excerpt: firstRowExcerpt() || 'Ligne détectée' };
    }

    if (cfg.mode === 'text') {
      const needle = (cfg.text || '').trim();
      if (!needle) return null;
      const haystack = document.body ? document.body.innerText || '' : '';
      if (!haystack.toLowerCase().includes(needle.toLowerCase())) return null;
      return { mode: 'text', label: needle, excerpt: needle };
    }

    const selector = (cfg.selector || '').trim();
    if (!selector) return null;
    let el = null;
    try {
      el = document.querySelector(selector);
    } catch {
      return { error: `Sélecteur invalide : ${selector}` };
    }
    if (!el) return null;
    const excerpt = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 140);
    return { mode: 'selector', label: selector, excerpt };
  }

  /** Tâche signalée récemment par une iframe de la même application. */
  function frameTask() {
    if (Date.now() - lastFrameReport.at > 4000 || !lastFrameReport.has) return null;
    return { mode: 'frame', label: 'iframe', excerpt: lastFrameReport.excerpt };
  }

  /** Détection unifiée : le document courant, puis les cadres internes. */
  function detectTask(cfg) {
    return findTask(cfg) || frameTask();
  }

  /** Attend qu'une tâche apparaisse (les pages dynamiques chargent après coup). */
  async function waitForTask(cfg) {
    // waitMs est exprimé en secondes (comme dans le popup).
    const deadline = Date.now() + Math.max(1, Number(cfg.waitMs) || 4) * 1000;
    let last = null;
    while (Date.now() < deadline) {
      const task = detectTask(cfg);
      if (task && task.error) return task;
      if (task) return task;
      last = null;
      await sleep(200);
    }
    return last;
  }

  function removeNodes() {
    document.getElementById(BANNER_ID)?.remove();
    document.getElementById(BADGE_ID)?.remove();
  }

  /** Retire seulement la pastille (la bannière reste si elle est affichée). */
  function removeBadge() {
    document.getElementById(BADGE_ID)?.remove();
  }

  const cardBase = [
    'position:fixed',
    'z-index:2147483647',
    'font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif',
    'border-radius:14px',
    'box-shadow:0 18px 44px -12px rgba(0,0,0,.45)',
    'border:1px solid rgba(0,0,0,.12)',
  ].join(';');

  /** Bannière « tâche détectée », visible même si le son est coupé. */
  function showBanner(task, tone = 'success') {
    const lifetime = Number(currentBannerMs);
    if (lifetime === 0) return; // bannière désactivée
    removeNodes();
    const error = tone === 'error';
    const banner = document.createElement('div');
    banner.id = BANNER_ID;
    banner.setAttribute('role', 'alert');
    banner.style.cssText = `${cardBase};top:16px;right:16px;max-width:360px;background:${error ? '#8a2c2c' : '#0f7b4f'};color:#fff;padding:14px 16px;line-height:1.35`;
    const title = document.createElement('div');
    title.textContent = error ? '⚠️ Configuration à corriger' : '✅ Une tâche vient d’apparaître';
    title.style.cssText = 'font-weight:700;font-size:14px;margin-bottom:6px';
    const detail = document.createElement('div');
    detail.textContent = task.excerpt || task.label;
    detail.style.cssText = 'font-size:13px;opacity:.95;margin-bottom:10px;max-height:80px;overflow:auto';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px';
    const stop = document.createElement('button');
    stop.textContent = error ? 'Ouvrir les réglages' : 'Arrêter la relance';
    stop.style.cssText = 'all:unset;cursor:pointer;background:rgba(255,255,255,.18);padding:6px 10px;border-radius:8px;font-size:12px';
    stop.onclick = () => {
      if (error) {
        banner.remove();
        return;
      }
      chrome.storage.local.set({ enabled: false });
      banner.remove();
    };
    const close = document.createElement('button');
    close.textContent = 'Fermer';
    close.style.cssText = 'all:unset;cursor:pointer;opacity:.8;padding:6px 10px;font-size:12px';
    close.onclick = () => banner.remove();
    actions.append(stop, close);
    banner.append(title, detail, actions);
    document.documentElement.appendChild(banner);
    if (lifetime > 0) setTimeout(() => banner.remove(), lifetime);
  }

  /** Pastille immédiate : « Surveillance… » dès l'ouverture de la page. */
  function showWaiting() {
    removeBadge();
    const badge = document.createElement('div');
    badge.id = BADGE_ID;
    badge.style.cssText = `${cardBase};bottom:16px;left:16px;background:rgba(17,17,19,.92);color:#f4f4f5;padding:8px 12px;font-size:12px;display:flex;align-items:center;gap:10px`;
    const label = document.createElement('span');
    label.textContent = 'Surveillance en cours…';
    const stop = document.createElement('button');
    stop.textContent = 'Arrêter';
    stop.style.cssText = 'all:unset;cursor:pointer;opacity:.75;text-decoration:underline';
    stop.onclick = () => {
      chrome.storage.local.set({ enabled: false });
      badge.remove();
    };
    badge.append(label, stop);
    document.documentElement.appendChild(badge);
  }

  /** Pastille avec un texte libre (suspension, reprise). */
  function showWaitingMessage(text) {
    const badge = document.getElementById(BADGE_ID);
    if (badge && badge.firstElementChild) {
      badge.firstElementChild.textContent = text;
      return;
    }
    showWaiting();
    const created = document.getElementById(BADGE_ID);
    if (created && created.firstElementChild) created.firstElementChild.textContent = text;
  }

  /** Pastille discrète pendant l'attente : compte à rebours + arrêt. */
  function showBadge(seconds, reloads) {
    removeBadge();
    const badge = document.createElement('div');
    badge.id = BADGE_ID;
    badge.style.cssText = `${cardBase};bottom:16px;left:16px;background:rgba(17,17,19,.92);color:#f4f4f5;padding:8px 12px;font-size:12px;display:flex;align-items:center;gap:10px`;
    const label = document.createElement('span');
    label.textContent = `Relance dans ${seconds} s · ${reloads} rechargement${reloads > 1 ? 's' : ''}`;
    const stop = document.createElement('button');
    stop.textContent = 'Arrêter';
    stop.style.cssText = 'all:unset;cursor:pointer;opacity:.75;text-decoration:underline';
    stop.onclick = () => {
      chrome.storage.local.set({ enabled: false });
      badge.remove();
    };
    badge.append(label, stop);
    document.documentElement.appendChild(badge);
  }

  function fireAlert(cfg, task, options = {}) {
    sessionStorage.setItem(FLAG, String(Date.now()));
    showBanner(task);
    if (options.silent) {
      chrome.storage.local.set({ lastAlertAt: Date.now(), lastAlertText: task.excerpt || task.label });
      sendStatus('alert', { text: task.excerpt || task.label });
      return;
    }
    chrome.runtime.sendMessage({
      type: 'ARA_ALERT',
      task,
      sound: cfg.sound,
      volume: cfg.volume,
      pageTitle: document.title,
      pageUrl: location.href,
    });
    chrome.storage.local.set({ lastAlertAt: Date.now(), lastAlertText: task.excerpt || task.label });
    sendStatus('alert', { text: task.excerpt || task.label });
  }

  function scheduleReload(cfg, reloads) {
    // Échéance fixe : même si le navigateur ralentit les minuteurs d'un onglet
    // en arrière-plan, le rechargement se déclenche à l'heure demandée.
    sendStatus('waiting', { reloads });
    let endsAt = Date.now() + Math.max(3, Number(cfg.intervalSec) || 20) * 1000;
    showBadge(Math.ceil((endsAt - Date.now()) / 1000), reloads);
    const tick = setInterval(() => {
      // Détection continue : inutile d'attendre le rechargement pour voir la tâche.
      const early = detectTask(cfg);
      if (early) {
        clearInterval(tick);
        removeNodes();
        handleTask(cfg, early);
        return;
      }
      const left = Math.ceil((endsAt - Date.now()) / 1000);
      if (left <= 0) {
        if (!canReloadNow(cfg)) {
          // Page en cours d'utilisation : on reporte au prochain créneau calme.
          endsAt = Date.now() + 5000;
          showWaitingMessage('Relance suspendue — vous utilisez la page');
          return;
        }
        clearInterval(tick);
        chrome.storage.local.get({ reloadCount: 0 }, (data) => {
          chrome.storage.local.set({ reloadCount: (data.reloadCount || 0) + 1, lastReloadAt: Date.now() });
        });
        location.reload();
        return;
      }
      showBadge(left, reloads);
    }, 500);
  }

  /** Alerte une tâche : bandeau persistant, son, puis surveillance de la fin. */
  function handleTask(cfg, task) {
    const excerpt = task.excerpt || task.label || '';
    taskRoute = routeInfo();
    // Alerte unique même si plusieurs onglets surveillent la même plateforme.
    const duplicateWindowMs = 6000;
    const previous = sessionStorage.getItem(LAST_TEXT);
    if (previous !== excerpt) {
      // Nouvelle tâche : nouveau cycle, donc compteur à zéro et sonnerie.
      chrome.storage.local.set({ reloadCount: 0 }, () => {
        chrome.storage.local.get({ lastAlertGlobalAt: 0 }, (data) => {
          const duplicate = Date.now() - Number(data.lastAlertGlobalAt || 0) < duplicateWindowMs;
          chrome.storage.local.set({ lastAlertGlobalAt: Date.now() });
          // Un autre onglet vient de sonner : on affiche seulement la bannière ici.
          fireAlert(cfg, { ...task, excerpt }, { silent: duplicate });
        });
        sessionStorage.setItem(LAST_TEXT, excerpt);
        sessionStorage.setItem(FLAG, String(Date.now()));
      });
    } else {
      showBanner(task);
      sessionStorage.setItem(FLAG, String(Date.now()));
    }
    if (cfg.autoResume) watchCompletion(cfg);
  }

  /**
   * La tâche est-elle vraiment terminée ? En mode « liste vide », seul le retour
   * du message d'absence le prouve : un écran qui n'affiche ni le message ni de
   * ligne (document ouvert, filtre, chargement) ne doit jamais déclencher la relance.
   */
  function completionConfirmed(cfg) {
    if (cfg.mode === 'absent') {
      const label = (cfg.text || '').trim().toLowerCase();
      if (!label) return false;
      const body = document.body ? (document.body.innerText || '').toLowerCase() : '';
      return body.includes(label);
    }
    return !detectTask(cfg);
  }

  /**
   * Après une alerte, on ne relance plus la page : on surveille sur place la
   * disparition de la tâche. Dès qu'elle est faite (2 relevés sans tâche),
   * le décompte repart de zéro et la relance reprend automatiquement.
   */
  function watchCompletion(cfg) {
    if (watching) return; // une seule boucle à la fois
    watching = true;
    let misses = 0;
    let stopped = false;
    const needed = Math.max(1, Number(cfg.resumeMisses) || 3);
    const timer = setInterval(async () => {
      if (stopped) return;
      const current = await getConfig();
      if (!current.enabled) {
        clearInterval(timer);
        watching = false;
        return;
      }
      // L'utilisateur a ouvert le document (autre route) : on ne conclut rien.
      if (taskRoute !== null && !sameRoute(taskRoute)) {
        misses = 0;
        return;
      }
      const task = detectTask(current);
      if (task) {
        misses = 0;
        const excerpt = task.excerpt || task.label || '';
        if (excerpt && excerpt !== sessionStorage.getItem(LAST_TEXT)) {
          // Une autre tâche est arrivée sans temps mort : nouvelle alerte.
          sessionStorage.setItem(LAST_TEXT, excerpt);
          chrome.storage.local.set({ reloadCount: 0 }, () => fireAlert(current, { ...task, excerpt }));
        }
        return;
      }
      // Vue indéterminée (ni message vide, ni ligne) : on attend, on ne conclut pas.
      if (!completionConfirmed(current)) {
        misses = 0;
        return;
      }
      misses += 1;
      if (misses < needed) return;
      stopped = true;
      watching = false;
      clearInterval(timer);
      sessionStorage.removeItem(FLAG);
      sessionStorage.removeItem(LAST_TEXT);
      chrome.storage.local.set(
        { reloadCount: 0, status: 'waiting', lastAlertAt: 0, lastAlertText: '' },
        () => sendStatus('waiting', { reloads: 0 }),
      );

      // La bannière reste affichée : elle disparaît avec le rechargement.
      const toast = document.createElement('div');
      toast.textContent = current.reloadOnResume
        ? '✅ Tâche terminée — rechargement…'
        : '✅ Tâche terminée — relance reprise';
      toast.style.cssText = `${cardBase};top:16px;right:16px;background:#1f2430;color:#fff;padding:12px 16px;font-size:13px;z-index:2147483646`;
      document.documentElement.appendChild(toast);

      if (current.reloadOnResume) {
        // On recharge dès que la page est redevenue calme : jamais en plein travail.
        const waitQuiet = () => {
          if (!canReloadNow(current)) {
            showWaitingMessage('Tâche terminée — reprise dès que vous avez fini');
            setTimeout(waitQuiet, 1500);
            return;
          }
          location.reload();
        };
        setTimeout(waitQuiet, 800);
        return;
      }
      removeNodes();
      setTimeout(() => toast.remove(), 3200);
      const { reloadCount = 0 } = await chrome.storage.local.get({ reloadCount: 0 });
      scheduleReload(current, reloadCount);
    }, Math.max(500, Number(cfg.resumePollMs) || 2000));
  }

  async function main() {
    const cfg = await getConfig();
    if (!cfg.enabled) {
      sendStatus('idle', { reason: 'disabled' });
      return;
    }
    if (!matchesTarget(cfg)) {
      sendStatus('idle', { reason: 'other-page', target: cfg.target, here: location.origin + location.pathname });
      return;
    }
    if (!IS_TOP) {
      startFrameReporter(cfg);
      return;
    }
    sendStatus('waiting', { target: cfg.target });
    showWaiting();

    const task = await waitForTask(cfg);

    if (task && task.error) {
      showBanner({ excerpt: task.error, label: 'Erreur de configuration' }, 'error');
      return;
    }

    if (task) {
      handleTask(cfg, task);
      return;
    }

    // Aucune tâche : le cycle normal reprend, décompte depuis le début.
    sessionStorage.removeItem(LAST_TEXT);
    if (!cfg.autoResume && sessionStorage.getItem(FLAG)) {
      return; // mode « arrêt après alerte »
    }
    sessionStorage.removeItem(FLAG);
    const { reloadCount = 0 } = await chrome.storage.local.get({ reloadCount: 0 });
    scheduleReload(cfg, reloadCount);
  }

  // Une erreur silencieuse laisserait l'utilisateur devant une page qui ne
  // bouge pas : on la remonte dans la console et dans le stockage.
  main().catch((error) => {
    console.warn('[relance-auto]', error);
    chrome.storage.local.set({ lastError: String(error && error.message ? error.message : error) });
  });
})();
