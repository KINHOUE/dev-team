import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { identity, type Product } from '../content/site';
import { useCatalog } from '../catalog/CatalogProvider';
import { Icon } from '../components/ui/Icon';
import { Logo } from '../components/ui/Logo';
import { buildGenericWhatsAppLink } from '../lib/whatsapp';
import { WALK_STOPS, type WalkStopId } from '../walkin/walkContent';
import {
  WALK_TRACK_VH,
  activeStopId,
  cameraZ,
  followProgress,
  layoutShelves,
  scrollTopForAnchor,
  walkProgress,
} from '../walkin/walkModel';
import { WalkOverlay } from '../walkin/WalkOverlay';
import { WalkProductPanel } from '../walkin/WalkProductPanel';
import { WalkStage } from '../walkin/WalkStage';
import '../walkin/walk-in.css';

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

/** Délai minimal de lissage : la caméra garde une courte glisse après le scroll. */
const FOLLOW_TAU = 0.28;

/**
 * Page « walk-in » : le visiteur entre dans la boutique Soleya en défilant.
 *
 * Une seule valeur pilote tout : `p` (0 = devant la façade, 1 = au comptoir).
 * Le moteur rAF lit scrollY, lisse `p`, puis écrit deux variables CSS sur la
 * racine — `--wi-p` (légendes, boutons, ligne d'appel) et `--wi-cam` (position
 * de la caméra dans le couloir 3D). React ne se re-rend que lorsque l'arrêt
 * actif change ou qu'une fiche produit s'ouvre.
 */
export function WalkInPage() {
  const { products } = useCatalog();
  const shelves = useMemo(() => layoutShelves(products), [products]);
  const pageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<WalkStopId>('entree');
  const [selected, setSelected] = useState<Product | null>(null);

  useEffect(() => {
    document.title = `${identity.brand} — Entrez dans la boutique`;
  }, []);

  // Moteur de marche : scroll → progression lissée → --wi-p / --wi-cam.
  useEffect(() => {
    const page = pageRef.current;
    const track = trackRef.current;
    if (!page || !track) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

    let span = Math.max(0, track.offsetHeight - window.innerHeight);
    const measure = () => {
      span = Math.max(0, track.offsetHeight - window.innerHeight);
    };
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    let current = -1;
    let lastId = '';
    let raf = 0;
    let last = performance.now();

    // Applique la progression courante au DOM : variables CSS + arrêt actif.
    const apply = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const target = walkProgress(window.scrollY, span);
      current = reduced.matches || current < 0 ? target : followProgress(current, target, dt, FOLLOW_TAU);
      page.style.setProperty('--wi-p', current.toFixed(5));
      page.style.setProperty('--wi-cam', `${cameraZ(current).toFixed(2)}px`);
      const id = activeStopId(WALK_STOPS, current);
      if (id !== lastId) {
        lastId = id;
        setActiveId(id);
      }
    };

    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame);
      apply(now);
    };
    raf = window.requestAnimationFrame(frame);
    // Repli si requestAnimationFrame est suspendu (onglet en arrière-plan) :
    // le scroll met la scène à jour immédiatement.
    const onScroll = () => apply(performance.now());
    window.addEventListener('scroll', onScroll, { passive: true });
    apply(performance.now());

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  const jumpTo = useCallback((anchor: number) => {
    const track = trackRef.current;
    if (!track) return;
    const span = track.offsetHeight - window.innerHeight;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: scrollTopForAnchor(anchor, span), behavior });
  }, []);

  const openPanel = useCallback((product: Product) => setSelected(product), []);
  const closePanel = useCallback(() => setSelected(null), []);

  return (
    <div ref={pageRef} className="wi" style={{ '--wi-track': WALK_TRACK_VH } as CssVars}>
      <header className="fixed inset-x-0 top-0 z-30">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            aria-label={`${identity.brand} — retour à l'accueil`}
            className="inline-flex min-h-touch items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Logo showTagline />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/#collection"
              className="hidden min-h-touch items-center rounded-lg border border-border/70 bg-background/60 px-3 text-[13px] font-medium text-text-muted backdrop-blur transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:inline-flex"
            >
              Catalogue
            </Link>
            <a
              href={buildGenericWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-10px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Icon name="whatsapp" className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
              <span className="sm:hidden">Commander</span>
            </a>
          </div>
        </div>
      </header>

      <main id="contenu">
        <div ref={trackRef} className="wi-track">
          <div className="wi-stage">
            <WalkStage shelves={shelves} onOpen={openPanel} />
            <WalkOverlay activeId={activeId} onJump={jumpTo} />
          </div>
        </div>
      </main>

      <WalkProductPanel product={selected} onClose={closePanel} />
    </div>
  );
}
