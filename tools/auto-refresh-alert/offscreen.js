/**
 * Document offscreen : synthèse du son d'alerte (aucun fichier à embarquer).
 * Web Audio démarre sans geste utilisateur dans un document offscreen.
 */
let ctx = null;

function context() {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** Joue une note avec une enveloppe douce (attaque rapide, extinction lente). */
function note(audio, { freq, start, duration, gain, type = 'sine' }) {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = audio.currentTime + start;
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

const PATTERNS = {
  // Accord montant, chaleureux (par défaut)
  chime: [
    { freq: 523.25, start: 0.0, duration: 0.5 },
    { freq: 659.25, start: 0.12, duration: 0.5 },
    { freq: 783.99, start: 0.24, duration: 0.9 },
    { freq: 1046.5, start: 0.36, duration: 0.9 },
  ],
  // Deux bips nets, plus « réveil »
  beep: [
    { freq: 880, start: 0.0, duration: 0.18 },
    { freq: 880, start: 0.28, duration: 0.18 },
    { freq: 880, start: 0.56, duration: 0.3 },
  ],
  // Cloche grave, discrète
  bell: [
    { freq: 329.63, start: 0.0, duration: 1.2 },
    { freq: 493.88, start: 0.05, duration: 1.0 },
  ],
};

async function play(kind = 'chime', volume = 0.8) {
  const audio = context();
  if (audio.state === 'suspended') await audio.resume();
  const pattern = PATTERNS[kind] || PATTERNS.chime;
  const base = Math.max(0.05, Math.min(1, Number(volume) || 0.8));
  for (const step of pattern) {
    note(audio, { ...step, gain: base * 0.35, type: kind === 'beep' ? 'square' : 'sine' });
  }
  // Deuxième passage pour être sûr d'être entendu
  setTimeout(() => {
    for (const step of pattern) {
      note(audio, { ...step, start: step.start, gain: base * 0.25 });
    }
  }, 1400);
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== 'ARA_PLAY') return false;
  play(message.kind, message.volume)
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: String(error) }));
  return true;
});

// Préchauffe l'AudioContext dès l'ouverture du document offscreen.
try {
  context();
} catch {
  /* ignoré : le contexte sera créé au premier son */
}
