import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '@dev-team/design-system';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Délai d'apparition en millisecondes (effet de cascade). */
  delay?: number;
}

/**
 * Révèle son contenu (fondu + léger glissement) à l'entrée dans le viewport.
 * Sans JS, sans IntersectionObserver ou avec « mouvement réduit », le contenu
 * reste visible : l'état masqué n'est armé que pour les éléments sous la ligne
 * de flottaison.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    // Déjà visible au montage : pas d'animation ni de flash.
    if (node.getBoundingClientRect().top < window.innerHeight) {
      setShown(true);
      return;
    }

    setArmed(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cx('reveal', armed && !shown && 'reveal-armed', className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
