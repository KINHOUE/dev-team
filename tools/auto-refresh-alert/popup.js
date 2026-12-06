/** Relance auto — interface de réglage. Chaque changement est enregistré aussitôt. */

const DEFAULTS = {
  enabled: false,
  intervalSec: 20,
  waitMs: 4,
  mode: 'selector',
  selector: '',
  text: '',
  target: '',
  sound: 'chime',
  volume: 0.8,
  bannerMs: 5000,
  reloadCount: 0,
  lastAlertAt: 0,
  lastAlertText: '',
  status: 'idle',
  autoResume: true,
  idleGuardMs: 20000,
  /** Plafond de suspension : au-delà, la relance repart même si un dialogue est ouvert. */
  maxSuspendMs: 120000,
  /** Plafond de la surveillance « tâche terminée » avant reprise du cycle. */
  watchMaxMs: 120000,
  lastError: '',
  lastReloadAt: 0,
  statusReason: '',
  statusHere: '',
  lastDiag: null,
};

const $ = (id) => document.getElementById(id);

const el = {
  enabled: $('enabled'),
  targetLabel: $('targetLabel'),
  usePage: $('usePage'),
  mode: $('mode'),
  selectorBlock: $('selectorBlock'),
  textLabel: $('textLabel'),
  textHint: $('textHint'),
  selector: $('selector'),
  textBlock: $('textBlock'),
  text: $('text'),
  intervalSec: $('intervalSec'),
  waitMs: $('waitMs'),
  sound: $('sound'),
  testSound: $('testSound'),
  bannerMs: $('bannerMs'),
  volume: $('volume'),
  volumeValue: $('volumeValue'),
  reloadCount: $('reloadCount'),
  pick: $('pick'),
  stateChip: $('stateChip'),
  stateText: $('stateText'),
  autoResume: $('autoResume'),
  idleGuardMs: $('idleGuardMs'),
  testDetect: $('testDetect'),
  detectResult: $('detectResult'),
  forceReload: $('forceReload'),
  reset: $('reset'),
  runDiag: $('runDiag'),
  diagSummary: $('diagSummary'),
  diagSuggestions: $('diagSuggestions'),
  diagVersion: $('diagVersion'),
  diagReload: $('diagReload'),
  diagAlert: $('diagAlert'),
  diagError: $('diagError'),
  lastAlert: $('lastAlert'),
  rearm: $('rearm'),
  saved: $('saved'),
};

let config = { ...DEFAULTS };

function flashSaved() {
  el.saved.classList.add('show');
  setTimeout(() => el.saved.classList.remove('show'), 1100);
}

const STATE_LABELS = {
  idle: 'Inactif',
  waiting: 'En attente d’une tâche',
  alert: 'Tâche détectée',
};

function renderStatus() {
  const state = config.status || 'idle';
  let label = STATE_LABELS[state] || 'Inactif';
  if (state === 'idle' && config.statusReason === 'other-page') label = 'Autre page — relance en pause';
  if (state === 'idle' && config.statusReason === 'disabled') label = 'Désactivée';
  // Suspension expliquée : activité dans la page, dialogue réellement ouvert, plafond.
  if (state === 'waiting' && config.statusReason) label = `Relance suspendue — ${config.statusReason}`;
  el.stateText.textContent =
    state === 'alert' && config.lastAlertText ? `Tâche : ${config.lastAlertText.slice(0, 42)}` : label;
  el.stateChip.className = `state ${state}`;
}

function render() {
  renderStatus();
  el.enabled.checked = Boolean(config.enabled);
  el.targetLabel.textContent = config.target || 'Non configurée';
  el.targetLabel.title = config.target || '';
  el.mode.value = config.mode;
  el.selector.value = config.selector;
  el.text.value = config.text;
  el.intervalSec.value = config.intervalSec;
  el.waitMs.value = config.waitMs;
  el.sound.value = config.sound;
  el.bannerMs.value = String(config.bannerMs ?? 5000);
  el.volume.value = Math.round(config.volume * 100);
  el.volumeValue.textContent = `${Math.round(config.volume * 100)} %`;
  el.reloadCount.textContent = config.reloadCount || 0;
  el.lastAlert.textContent = config.lastAlertAt
    ? `Alerte : ${new Date(config.lastAlertAt).toLocaleTimeString('fr-FR')}`
    : 'Aucune alerte';
  el.autoResume.checked = config.autoResume !== false;
  el.idleGuardMs.value = String(config.idleGuardMs ?? 20000);
  const hhmm = (ts) => (ts ? new Date(ts).toLocaleTimeString('fr-FR') : '—');
  el.diagVersion.textContent = chrome.runtime.getManifest().version;
  el.diagReload.textContent = hhmm(config.lastReloadAt);
  el.diagAlert.textContent = hhmm(config.lastAlertAt);
  el.diagError.textContent = config.lastError || '—';
  const d = config.lastDiag;
  if (d) {
    const cands = Object.keys(d.candidates || {}).slice(0, 4).join(', ') || 'aucun';
    const parts = [];
    if (config.diagFrames > 1) parts.push(`cadres analysés: ${config.diagFrames}`);
    parts.push(`sélecteur: ${d.selectorCount}`);
    parts.push(`trouvés: ${cands}`);
    if (d.inIframe) parts.push('(meilleur cadre = iframe)');
    el.diagSummary.textContent = parts.join(' · ');
    el.diagSummary.className = d.selectorCount > 0 ? 'hint ok' : 'hint ko';
  } else {
    el.diagSummary.textContent = 'aucun diagnostic lancé';
    el.diagSummary.className = 'hint';
  }

  // Suggestions cliquables : un clic remplit et enregistre le sélecteur.
  el.diagSuggestions.innerHTML = '';
  for (const item of (d && Array.isArray(d.suggestions) ? d.suggestions : [])) {
    const button = document.createElement('button');
    button.textContent = `${item.selector} (${item.count})`;
    button.title = 'Utiliser ce sélecteur';
    button.addEventListener('click', () => {
      el.selector.value = item.selector;
      save({ selector: item.selector, mode: 'selector' }, { reload: true });
    });
    el.diagSuggestions.appendChild(button);
  }
  const isSelector = config.mode === 'selector';
  el.selectorBlock.classList.toggle('hidden', !isSelector);
  el.textBlock.classList.toggle('hidden', isSelector);
  if (config.mode === 'absent') {
    el.textLabel.textContent = 'Message affiché quand il n’y a aucune tâche';
    el.text.value = config.text || 'Aucune donnée';
    el.textHint.textContent = 'Dès que ce message disparaît, une tâche est considérée présente.';
  } else {
    el.textLabel.textContent = 'Texte à surveiller';
    el.textHint.textContent = 'Le texte doit être absent tant qu’il n’y a pas de tâche.';
  }
}

function save(patch, { reload = false } = {}) {
  config = { ...config, ...patch };
  chrome.storage.local.set(patch, () => {
    flashSaved();
    render();
    if (reload) reloadActiveTab();
  });
}

/** Recharge l'onglet courant pour appliquer la configuration tout de suite. */
async function reloadActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) chrome.tabs.reload(tab.id);
}

async function useCurrentPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) return;
  let target = '';
  try {
    const url = new URL(tab.url);
    // Applications à ancre (#/route) : on ne garde que l'origine, sinon chaque
    // changement de route créerait une « autre page » et couperait la relance.
    target = url.hash && url.pathname === '/' ? url.origin : url.origin + url.pathname.replace(/\/[^/]*\.[a-z0-9]+$/i, '/');
  } catch {
    target = tab.url;
  }
  save({ target }, { reload: true });
}

/** Efface le verrou d'alerte de l'onglet et remet les compteurs à zéro. */
async function rearm() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => sessionStorage.removeItem('ara:alertedAt'),
      });
    } catch {
      /* page non autorisée : on continue */
    }
  }
  save({ lastAlertAt: 0, lastAlertText: '', reloadCount: 0 }, { reload: true });
}

el.enabled.addEventListener('change', () => save({ enabled: el.enabled.checked }, { reload: true }));
el.mode.addEventListener('change', () => {
  const mode = el.mode.value;
  const patch = { mode };
  // En mode « liste vide », le message par défaut doit être enregistré :
  // sinon le stockage garde une chaîne vide et la détection ne compare rien.
  if (mode === 'absent' && !(config.text || '').trim()) patch.text = 'Aucune donnée';
  save(patch, { reload: true });
});
el.selector.addEventListener('change', () => save({ selector: el.selector.value.trim() }, { reload: true }));
el.text.addEventListener('change', () => save({ text: el.text.value.trim() }, { reload: true }));
el.intervalSec.addEventListener('change', () =>
  save({ intervalSec: Math.max(3, Number(el.intervalSec.value) || 20) }, { reload: true }),
);
el.waitMs.addEventListener('change', () =>
  save({ waitMs: Math.max(1, Math.min(30, Number(el.waitMs.value) || 4)) }), 
);
el.sound.addEventListener('change', () => save({ sound: el.sound.value }));
el.bannerMs.addEventListener('change', () => save({ bannerMs: Number(el.bannerMs.value) }));
el.volume.addEventListener('input', () => {
  el.volumeValue.textContent = `${el.volume.value} %`;
  config.volume = Number(el.volume.value) / 100;
});
el.volume.addEventListener('change', () => save({ volume: Number(el.volume.value) / 100 }));
el.usePage.addEventListener('click', useCurrentPage);

/** Injection du sélecteur visuel dans l'onglet actif, puis fermeture du popup. */
async function startPicker() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['picker.js'] });
    await chrome.tabs.update(tab.id, { active: true });
    window.close();
  } catch (error) {
    el.stateText.textContent = 'Impossible de viser sur cette page';
    el.stateChip.className = 'state';
  }
}

el.pick.addEventListener('click', startPicker);

el.autoResume.addEventListener('change', () =>
  save({ autoResume: el.autoResume.checked }, { reload: true }),
);
el.idleGuardMs.addEventListener('change', () => save({ idleGuardMs: Number(el.idleGuardMs.value) }));

/** Vérifie sur la page active combien d'éléments le sélecteur attrape. */
async function testDetection() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  const selector = el.selector.value.trim();
  const response = await chrome.runtime.sendMessage({
    type: 'ARA_TEST_DETECT',
    tabId: tab.id,
    selector,
    mode: config.mode,
    text: el.text.value.trim(),
  });
  if (!response) {
    el.detectResult.textContent = 'page non analysable';
    el.detectResult.className = 'hint ko';
    return;
  }
  if (response.mode === 'absent' && !response.ok) {
    el.detectResult.textContent = 'message à surveiller vide → renseignez « Aucune donnée »';
    el.detectResult.className = 'hint ko';
    return;
  }
  if (!response.ok || response.count < 0) {
    el.detectResult.textContent = 'sélecteur invalide';
    el.detectResult.className = 'hint ko';
    return;
  }
  if (response.mode === 'absent') {
    if (response.state === 'empty') {
      el.detectResult.textContent = 'liste vide → aucune tâche (surveillance active)';
      el.detectResult.className = 'hint';
    } else if (response.state === 'rows') {
      el.detectResult.textContent = `${response.rows} ligne(s) de données → tâche détectée`;
      el.detectResult.className = 'hint ok';
    } else {
      el.detectResult.textContent = 'état indéterminé (ni message vide, ni ligne) → aucune décision';
      el.detectResult.className = 'hint ko';
    }
    return;
  }
  el.detectResult.textContent =
    response.count === 0
      ? 'aucune tâche pour l’instant'
      : `${response.count} tâche${response.count > 1 ? 's' : ''} détectée${response.count > 1 ? 's' : ''}`;
  el.detectResult.className = response.count > 0 ? 'hint ok' : 'hint';
}

el.testDetect.addEventListener('click', testDetection);

/** Injecte le panneau de diagnostic dans la page active. */
el.runDiag.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['diag.js'] });
  setTimeout(() => {
    chrome.storage.local.get(null, (all) => {
      const entries = Object.entries(all || {})
        .filter(([key]) => key.startsWith('lastDiag:'))
        .map(([, value]) => value)
        .filter(Boolean);
      entries.sort((a, b) => (b.selectorCount || 0) - (a.selectorCount || 0));
      config.lastDiag = entries[0] || null;
      config.diagFrames = entries.length;
      render();
    });
  }, 1200);
});

el.reset.addEventListener('click', () => {
  chrome.storage.local.clear(() => {
    chrome.storage.local.get(DEFAULTS, (data) => {
      config = { ...DEFAULTS, ...data };
      render();
      flashSaved();
    });
  });
});

el.forceReload.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) await chrome.runtime.sendMessage({ type: 'ARA_FORCE_RELOAD', tabId: tab.id });
});
el.rearm.addEventListener('click', rearm);
el.testSound.addEventListener('click', () => {
  chrome.runtime.sendMessage({
    type: 'ARA_TEST_SOUND',
    sound: el.sound.value,
    volume: Number(el.volume.value) / 100,
  });
});

chrome.storage.local.get(DEFAULTS, (data) => {
  config = { ...DEFAULTS, ...data };
  // Réparation silencieuse : mode « liste vide » sans message enregistré.
  if (config.mode === 'absent' && !String(config.text || '').trim()) {
    config.text = 'Aucune donnée';
    chrome.storage.local.set({ text: 'Aucune donnée' });
  }
  render();
});

// Rafraîchit le compteur et le statut pendant que le popup est ouvert.
setInterval(() => {
  chrome.storage.local.get(
    {
      reloadCount: 0,
      lastAlertAt: 0,
      status: 'idle',
      lastAlertText: '',
      selector: '',
      lastError: '',
      lastReloadAt: 0,
      statusReason: '',
      lastDiag: null,
    },
    (data) => {
      config.reloadCount = data.reloadCount;
      config.lastAlertAt = data.lastAlertAt;
      config.lastAlertText = data.lastAlertText;
      config.status = data.status;
      config.lastError = data.lastError;
      config.lastReloadAt = data.lastReloadAt;
      config.statusReason = data.statusReason;
      config.lastDiag = data.lastDiag;
      if (data.selector && data.selector !== el.selector.value) el.selector.value = data.selector;
      render();
    },
  );
}, 900);
