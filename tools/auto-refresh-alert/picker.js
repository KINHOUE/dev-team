/**
 * Sélecteur visuel — injecté à la demande depuis le popup.
 * L'utilisateur survole la page (l'élément est encadré), clique sur une tâche,
 * et l'extension enregistre un sélecteur CSS stable pointant dessus.
 */
(() => {
  'use strict';

  const UI_ID = 'ara-picker-ui';
  const STYLE_ID = 'ara-picker-style';
  if (document.getElementById(UI_ID)) return; // déjà actif

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #${UI_ID}-box {
      position: fixed; z-index: 2147483646; pointer-events: none;
      border: 2px solid #6d8bff; background: rgba(109,139,255,.16);
      border-radius: 4px; transition: all .05s linear;
    }
    #${UI_ID}-label {
      position: fixed; z-index: 2147483647; pointer-events: none;
      font: 12px/1.3 ui-monospace, Consolas, monospace; color: #fff;
      background: #1f2430; padding: 3px 7px; border-radius: 5px;
      box-shadow: 0 4px 14px rgba(0,0,0,.35); max-width: 60vw;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    #${UI_ID}-hint {
      position: fixed; z-index: 2147483647; left: 50%; bottom: 18px;
      transform: translateX(-50%); font: 13px/1.4 system-ui, sans-serif;
      color: #fff; background: #1f2430; padding: 8px 14px; border-radius: 10px;
      box-shadow: 0 10px 30px rgba(0,0,0,.4); pointer-events: none;
    }
  `;
  document.documentElement.appendChild(style);

  const box = document.createElement('div');
  box.id = `${UI_ID}-box`;
  const label = document.createElement('div');
  label.id = `${UI_ID}-label`;
  const hint = document.createElement('div');
  hint.id = `${UI_ID}-hint`;
  hint.textContent = 'Cliquez sur une tâche · Échap pour annuler';
  document.documentElement.append(box, label, hint);

  let current = null;

  const isOurs = (el) => el && (el.id?.startsWith(UI_ID) || el.closest?.(`#${UI_ID}-hint`));
  const skipTags = new Set(['HTML', 'BODY', 'HEAD', 'SCRIPT', 'STYLE']);
  const ATTRS = ['data-testid', 'data-test', 'data-qa', 'data-task', 'data-id', 'name', 'aria-label'];

  function escapeIdent(value) {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  /** Classes exploitables : on écarte les classes générées (hash, chiffres, trop longues). */
  function stableClasses(el) {
    return [...el.classList]
      .filter((name) => name.length <= 30 && !/^(css|sc|jsx|svelte)-/.test(name))
      .filter((name) => !/[0-9a-f]{6,}/i.test(name))
      .filter((name) => !/\d{2,}/.test(name))
      .slice(0, 2);
  }

  /**
   * Élément « parlant » à retenir : on remonte depuis le point cliqué jusqu'au
   * premier élément qui porte un id, un attribut de test ou une classe stable.
   * Cliquer au milieu d'un texte sélectionne donc la ligne de tâche, pas le <span>.
   */
  function anchorOf(el) {
    let node = el;
    for (let depth = 0; depth < 7 && node && node.nodeType === 1; depth += 1) {
      if (node === document.documentElement || skipTags.has(node.tagName)) break;
      if (node.id && !node.id.startsWith('ara-')) return node;
      if (ATTRS.some((attr) => node.getAttribute?.(attr))) return node;
      if (stableClasses(node).length) return node;
      node = node.parentElement;
    }
    return el;
  }

  function countOf(selector) {
    try {
      return document.querySelectorAll(selector).length;
    } catch {
      return 0;
    }
  }

  /** Chemin hiérarchique de secours : tag + classe, sinon :nth-of-type. */
  function pathSelector(anchor) {
    const parts = [];
    let node = anchor;
    for (let depth = 0; depth < 5 && node && node.nodeType === 1; depth += 1) {
      if (node === document.documentElement) break;
      let part = node.tagName.toLowerCase();
      const classes = stableClasses(node);
      if (node.id && !node.id.startsWith('ara-')) {
        parts.unshift(`#${escapeIdent(node.id)}`);
        break;
      }
      if (classes.length) {
        part += `.${classes.map(escapeIdent).join('.')}`;
      } else if (node.parentElement) {
        const sameTag = [...node.parentElement.children].filter((child) => child.tagName === node.tagName);
        if (sameTag.length > 1) part += `:nth-of-type(${sameTag.indexOf(node) + 1})`;
      }
      parts.unshift(part);
      const candidate = parts.join(' > ');
      if (countOf(candidate) >= 1) {
        // Assez précis dès qu'on ne dépasse pas quelques dizaines de correspondances
        if (countOf(candidate) <= 20) return candidate;
      }
      node = node.parentElement;
    }
    return parts.join(' > ');
  }

  /**
   * Sélecteur final, du plus robuste au plus fragile :
   * id stable → classe → attribut de test (présence) → attribut + valeur → chemin.
   * Une valeur qui ressemble à un identifiant (« 42 », hash) est refusée : elle ne
   * vaudrait que pour la tâche affichée et raterait la suivante.
   */
  function buildSelector(el) {
    if (!el || el.nodeType !== 1) return null;
    const anchor = anchorOf(el);
    const looksDynamic = (value) => !value || /\d{2,}/.test(value) || /[0-9a-f]{8,}/i.test(value);

    const candidates = [];

    if (anchor.id && !anchor.id.startsWith('ara-') && !looksDynamic(anchor.id)) {
      candidates.push(`#${escapeIdent(anchor.id)}`);
    }

    const classes = stableClasses(anchor);
    if (classes.length) {
      candidates.push(`${anchor.tagName.toLowerCase()}.${classes.map(escapeIdent).join('.')}`);
      candidates.push(`.${classes.map(escapeIdent).join('.')}`);
    }

    for (const attr of ATTRS) {
      if (!anchor.getAttribute?.(attr)) continue;
      candidates.push(`[${attr}]`); // présence : vaut pour toutes les tâches
    }

    for (const attr of ['data-testid', 'data-test', 'data-qa', 'name', 'aria-label']) {
      const value = anchor.getAttribute?.(attr);
      if (value && !looksDynamic(value)) candidates.push(`[${attr}="${value.replace(/"/g, '\\"')}"]`);
    }

    for (const candidate of candidates) {
      const total = countOf(candidate);
      if (total >= 1 && total <= 200) return candidate;
    }

    const fallback = pathSelector(anchor);
    return countOf(fallback) ? fallback : null;
  }

  function describe(el) {
    const anchor = anchorOf(el);
    if (anchor.id && !anchor.id.startsWith('ara-')) return `#${anchor.id}`;
    const classes = stableClasses(anchor);
    return `${anchor.tagName.toLowerCase()}${classes.length ? '.' + classes.join('.') : ''}`;
  }

  function draw(el) {
    const rect = el.getBoundingClientRect();
    box.style.top = `${rect.top}px`;
    box.style.left = `${rect.left}px`;
    box.style.width = `${rect.width}px`;
    box.style.height = `${rect.height}px`;
    box.style.display = 'block';
    label.textContent = describe(el);
    // Au-dessus de l'élément, sauf si la place manque (haut de page) : l'étiquette
    // se place alors à l'intérieur du cadre pour ne rien masquer.
    const above = rect.top > 30;
    label.style.top = `${above ? rect.top - 24 : rect.top + 2}px`;
    label.style.left = `${Math.max(4, Math.min(rect.left + 4, window.innerWidth - 220))}px`;
    label.style.display = 'block';
  }

  function cleanup() {
    document.removeEventListener('mousemove', onMove, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKey, true);
    box.remove();
    label.remove();
    hint.remove();
    style.remove();
  }

  function onMove(event) {
    const el = event.target;
    if (!el || el.nodeType !== 1 || isOurs(el) || skipTags.has(el.tagName)) {
      box.style.display = 'none';
      label.style.display = 'none';
      return;
    }
    current = el;
    draw(el);
  }

  function onClick(event) {
    if (isOurs(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const target = event.target;
    const selector = buildSelector(target);
    const matches = selector ? document.querySelectorAll(selector).length : 0;
    cleanup();
    document.getElementById(`${UI_ID}-done`)?.remove();
    const done = document.createElement('div');
    done.id = `${UI_ID}-done`;
    done.textContent = selector ? `✅ Sélecteur enregistré : ${selector}` : '❌ Élément non reconnu';
    done.style.cssText = 'position:fixed;z-index:2147483647;left:50%;bottom:18px;transform:translateX(-50%);font:13px system-ui;color:#fff;background:#0f7b4f;padding:8px 14px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4)';
    document.documentElement.appendChild(done);
    setTimeout(() => done.remove(), 3500);
    chrome.runtime.sendMessage({
      type: 'ARA_PICKED',
      selector,
      matches,
      preview: target.innerText ? target.innerText.trim().replace(/\s+/g, ' ').slice(0, 120) : '',
    });
  }

  function onKey(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    cleanup();
    document.getElementById(`${UI_ID}-done`)?.remove();
  }

  document.addEventListener('mousemove', onMove, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKey, true);
})();
