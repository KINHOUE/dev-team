/**
 * Relance auto — service worker.
 * Reçoit les alertes du script de page, crée la notification système et
 * demande au document offscreen de jouer le son (seul contexte où l'audio
 * n'est pas bloqué par la politique d'autoplay).
 */
const OFFSCREEN_PATH = 'offscreen.html';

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
    // Si le son échoue, la notification reste : l'utilisateur est prévenu.
    console.warn('[relance-auto] son indisponible', error);
  }
}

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

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'ARA_ALERT') {
    const excerpt = message.task?.excerpt || message.task?.label || 'Nouvelle tâche détectée';
    notify('Nouvelle tâche disponible', excerpt.slice(0, 200));
    playSound(message.sound, message.volume).finally(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === 'ARA_TEST_SOUND') {
    playSound(message.sound, message.volume).finally(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === 'ARA_TEST_NOTIFICATION') {
    notify('Test — Relance auto', 'Les notifications fonctionnent.');
    sendResponse({ ok: true });
    return false;
  }

  return false;
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get({ sound: null }, (data) => {
    if (!data.sound) chrome.storage.local.set({ sound: 'chime', volume: 0.8 });
  });
});
