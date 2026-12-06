/**
 * Relance auto — service worker.
 * Rôles : notification système, lecture du son (document offscreen), badge de
 * l'icône et retour sur l'onglet au clic de la notification.
 */
const OFFSCREEN_PATH = 'offscreen.html';

/* ---------------------------------------------------------------- badge --- */

const BADGES = {
  waiting: { text: '', color: '#4f46e5' },
  alert: { text: '!', color: '#0f7b4f' },
  pick: { text: '✓', color: '#6d8bff' },
  error: { text: '×', color: '#8a2c2c' },
};

function setBadge(kind, text) {
  const preset = BADGES[kind] || BADGES.waiting;
  const label = typeof text === 'string' ? text : preset.text;
  chrome.action.setBadgeBackgroundColor({ color: preset.color });
  chrome.action.setBadgeText({ text: label });
  if (label) chrome.action.setBadgeTextColor?.({ color: '#ffffff' });
}

/* ---------------------------------------------------------------- audio --- */

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: OFFSCREEN_PATH,
    reasons: ['AUDIO_PLAYBACK'],
    justification: 'Alerte sonore quand une nouvelle tâche apparaît',
  });
}

async function playSound(kind, volume) {
  try {
    await ensureOffscreen();
    await chrome.runtime.sendMessage({ type: 'ARA_PLAY', kind: kind || 'chime', volume: volume ?? 0.8 });
  } catch (error) {
    // Le son peut échouer (pas de périphérique, permission) : la notification reste.
    console.warn('[relance-auto] son indisponible', error);
  }
}

/* --------------------------------------------------------- notification --- */

let lastAlertTabId = null;

function notify(title, message) {
  chrome.notifications.create(
    `ara-${Date.now()}`,
    {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title,
      message: message || 'Ouvrez l’onglet pour voir la tâche.',
      priority: 2,
      requireInteraction: true,
    },
    () => void chrome.runtime.lastError,
  );
}

/** Clic sur la notification : on ramène l'onglet de la tâche au premier plan. */
chrome.notifications.onClicked.addListener(() => {
  if (!lastAlertTabId) return;
  chrome.tabs.get(lastAlertTabId, (tab) => {
    if (chrome.runtime.lastError || !tab) return;
    chrome.tabs.update(lastAlertTabId, { active: true });
    if (tab.windowId) chrome.windows.update(tab.windowId, { focused: true });
  });
  chrome.notifications.getAll((all) => Object.keys(all || {}).forEach((id) => chrome.notifications.clear(id)));
});

/* -------------------------------------------------------------- messages --- */

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'ARA_ALERT') {
    const excerpt = message.task?.excerpt || message.task?.label || 'Nouvelle tâche détectée';
    lastAlertTabId = sender?.tab?.id ?? null;
    notify('Nouvelle tâche disponible', excerpt.slice(0, 200));
    setBadge('alert');
    playSound(message.sound, message.volume).finally(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === 'ARA_STATUS') {
    if (message.state === 'alert') {
      setBadge('alert');
    } else if (message.state === 'waiting') {
      // Le badge affiche le nombre de rechargements de la session en cours.
      const count = Number(message.reloads) || 0;
      setBadge('waiting', count > 0 ? String(Math.min(99, count)) : '');
    } else {
      setBadge('waiting', '');
    }
    chrome.storage.local.set({
      status: message.state,
      statusAt: Date.now(),
      statusReason: message.reason || '',
      statusHere: message.here || '',
    });
    sendResponse({ ok: true });
    return false;
  }

  if (message?.type === 'ARA_PICKED') {
    if (!message.selector) {
      notify('Sélecteur introuvable', 'Réessayez en cliquant au centre de la tâche.');
      setBadge('error');
      sendResponse({ ok: false });
      return false;
    }
    // Si aucune page n'a été définie, la sélection la définit : sinon la relance
    // ne démarrerait jamais (le script sortirait sur « autre page »).
    chrome.storage.local.get({ target: '' }, (data) => {
      const patch = { selector: message.selector, mode: 'selector', lastPickAt: Date.now() };
      const url = sender?.tab?.url;
      if (!data.target && url && /^https?:/.test(url)) {
        try {
          patch.target = new URL(url).origin;
        } catch {
          /* URL inexploitable : on laisse la cible vide */
        }
      }

      chrome.storage.local.set(patch, () => {
        setBadge('pick');
        notify('Sélecteur enregistré', `${message.selector} — ${message.matches} élément(s) trouvé(s)`);

        // L'onglet se recharge une fois le réglage écrit : la relance démarre
        // aussitôt. On efface d'abord le verrou d'alerte, sinon la nouvelle
        // alerte resterait muette (déjà alerté dans cet onglet).
        const tabId = sender?.tab?.id;
        if (tabId) {
          chrome.scripting
            .executeScript({
              target: { tabId },
              func: () => {
                sessionStorage.removeItem('ara:alertedAt');
                sessionStorage.removeItem('ara:lastAlertText');
              },
            })
            .catch(() => {})
            .finally(() => setTimeout(() => chrome.tabs.reload(tabId), 1200));
        }
      });

      sendResponse({ ok: true });
    });
    return true;
  }

  if (message?.type === 'ARA_TEST_DETECT') {
    const tabId = message.tabId ?? sender?.tab?.id;
    const needsSelector = message.mode !== 'absent';
    if (!tabId || (needsSelector && !message.selector)) {
      sendResponse({ ok: false, count: -1, error: 'Aucune page ou sélecteur absent' });
      return false;
    }
    chrome.scripting
      .executeScript({
        target: { tabId, allFrames: true },
        func: ({ selector, mode, text }) => {
          const body = document.body ? document.body.innerText || '' : '';
          const rows = [...document.querySelectorAll('tbody tr, [role="row"]')].filter((row) => {
            if (row.closest('thead')) return false;
            return row.querySelector('td, [role="gridcell"], [role="cell"]') !== null;
          }).length;
          if (mode === 'absent') {
            const emptyVisible = text ? body.toLowerCase().includes(String(text).toLowerCase()) : false;
            const state = emptyVisible ? 'empty' : rows > 0 ? 'rows' : 'unknown';
            return { ok: Boolean(text), mode, emptyVisible, rows, state, count: state === 'rows' ? rows : 0 };
          }
          try {
            return { ok: true, mode: 'selector', count: document.querySelectorAll(selector).length, rows };
          } catch {
            return { ok: false, mode: 'selector', count: -1, rows };
          }
        },
        args: [{ selector: message.selector, mode: message.mode, text: message.text }],
      })
      .then((results) => {
        // Plusieurs cadres possibles : on garde celui qui voit le plus de lignes.
        const all = (results || []).map((entry) => entry?.result).filter((r) => r && r.ok !== false);
        const best = all.sort((a, b) => (b.rows || 0) - (a.rows || 0))[0];
        sendResponse({ ok: true, ...(best || {}) });
      })
      .catch((error) => sendResponse({ ok: false, count: -1, error: String(error) }));
    return true;
  }

  if (message?.type === 'ARA_FORCE_RELOAD') {
    const tabId = message.tabId ?? sender?.tab?.id;
    if (tabId) chrome.tabs.reload(tabId);
    sendResponse({ ok: Boolean(tabId) });
    return false;
  }

  if (message?.type === 'ARA_TEST_SOUND') {
    playSound(message.sound, message.volume).finally(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === 'ARA_TEST_NOTIFICATION') {
    lastAlertTabId = sender?.tab?.id ?? null;
    notify('Test — Relance auto', 'Cliquez sur cette notification pour revenir à l’onglet.');
    sendResponse({ ok: true });
    return false;
  }

  return false;
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get({ sound: null }, (data) => {
    if (!data.sound) chrome.storage.local.set({ sound: 'chime', volume: 0.8 });
  });
  setBadge('waiting', '');
});
