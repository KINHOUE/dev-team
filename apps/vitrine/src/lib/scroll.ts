/**
 * Défilement vers une ancre.
 * Utilise le défilement fluide quand l'onglet est visible et que l'utilisateur
 * n'a pas demandé moins de mouvement ; sinon un saut instantané (onglet en
 * arrière-plan, navigateur sans animation) — le résultat reste identique.
 */
export function prefersInstantScroll(): boolean {
  if (typeof window === 'undefined') return true;
  if (typeof document !== 'undefined' && document.hidden) return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function scrollToAnchor(id: string): boolean {
  const target = document.getElementById(decodeURIComponent(id));
  if (!target) return false;
  const behavior: ScrollBehavior = prefersInstantScroll() ? 'auto' : 'smooth';
  target.scrollIntoView({ behavior, block: 'start' });
  return true;
}
