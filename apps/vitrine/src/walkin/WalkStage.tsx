import type { CSSProperties } from 'react';
import { cx } from '@dev-team/design-system';
import { identity, type Product } from '../content/site';
import { stockSummary } from '../lib/catalog';
import { formatFCFA } from '../lib/format';
import { LogoMark } from '../components/ui/Logo';
import { WALK_STOPS } from './walkContent';
import { WALK_GEOMETRY, type ShelfSpot } from './walkModel';

/** Propriétés CSS personnalisées passées en style inline. */
type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const CATEGORY_LABEL: Record<Product['category'], string> = {
  homme: 'Homme',
  femme: 'Femme',
  enfant: 'Enfant',
};

/** Enseignes d'allée suspendues, dérivées des arrêts (libellé + position z). */
const SIGN_Z: Partial<Record<(typeof WALK_STOPS)[number]['id'], number>> = {
  homme: WALK_GEOMETRY.signs.homme,
  femme: WALK_GEOMETRY.signs.femme,
  enfant: WALK_GEOMETRY.signs.enfant,
};

const SIGNS = WALK_STOPS.flatMap((stop) => {
  const z = SIGN_Z[stop.id];
  return stop.sign && z !== undefined ? [{ id: stop.id, label: stop.sign, z }] : [];
});

/** Un panneau produit accroché au mur (bouton ouvrant la fiche). */
function ShelfBoard({ spot, onOpen }: { spot: ShelfSpot; onOpen: (product: Product) => void }) {
  const { product } = spot;
  const stock = stockSummary(product);
  const fullyOut = product.sizes.every((size) => !size.inStock);
  const stockLabel = fullyOut ? 'Rupture' : stock.label;

  return (
    <div
      className={cx('wi-shelf', spot.side === 'left' && 'wi-shelf--left')}
      style={{ '--z': `${spot.z}px` } as CssVars}
      data-shelf={product.id}
    >
      <span className="wi-halo" aria-hidden="true" />
      <button
        type="button"
        className="wi-board"
        onClick={() => onOpen(product)}
        aria-label={`${product.name}, ${formatFCFA(product.priceFCFA)}${stockLabel ? `, ${stockLabel}` : ''} — ouvrir la fiche`}
      >
        <span className="wi-board-media">
          <img
            src={product.image}
            alt=""
            width={1200}
            height={800}
            loading="eager"
            decoding="async"
            draggable={false}
          />
          <span className="wi-board-num" aria-hidden="true">
            {String(spot.index + 1).padStart(2, '0')}
          </span>
          {product.badge ? (
            <span
              className={cx('wi-board-badge', product.badge === 'Rupture' && 'wi-board-badge--rupture')}
              aria-hidden="true"
            >
              {product.badge}
            </span>
          ) : null}
        </span>
        <span className="wi-board-info">
          <span className="wi-board-cat">{CATEGORY_LABEL[product.category] ?? product.category}</span>
          <span className="wi-board-name">{product.name}</span>
          <span className="wi-board-row">
            <span className="wi-board-price">{formatFCFA(product.priceFCFA)}</span>
            {stockLabel ? <span className="wi-board-stock">{stockLabel}</span> : null}
          </span>
        </span>
      </button>
    </div>
  );
}

interface WalkStageProps {
  shelves: ShelfSpot[];
  onOpen: (product: Product) => void;
}

/**
 * Le décor 3D de la boutique : sol, plafond, murs, façade, enseignes, panneaux
 * produits et mur du comptoir. Toutes les positions fixes sont en px du monde ;
 * seule la largeur du couloir et la taille des panneaux sont pilotées par CSS
 * (--wi-hw, --wi-bw) pour s'adapter aux petits écrans.
 */
export function WalkStage({ shelves, onOpen }: WalkStageProps) {
  return (
    <div className="wi-world">
      <div className="wi-plane wi-ceiling" aria-hidden="true" />
      <div className="wi-plane wi-floor" aria-hidden="true" />
      <div className="wi-plane wi-wall wi-wall--left" aria-hidden="true" />
      <div className="wi-plane wi-wall wi-wall--right" aria-hidden="true" />

      <div className="wi-facade" aria-hidden="true">
        <div className="wi-pillar wi-pillar--left">
          <span className="wi-vitrine" />
        </div>
        <div className="wi-pillar wi-pillar--right">
          <span className="wi-vitrine" />
        </div>
        <div className="wi-facade-header">
          <span className="wi-sign-name">
            Sole<span>ya</span>
          </span>
          <span className="wi-sign-sub">{identity.tagline}</span>
        </div>
      </div>

      {SIGNS.map((sign) => (
        <div key={sign.id} className="wi-aisle-sign" style={{ '--z': `${sign.z}px` } as CssVars} aria-hidden="true">
          {sign.label}
        </div>
      ))}

      {shelves.map((spot) => (
        <ShelfBoard key={spot.product.id} spot={spot} onOpen={onOpen} />
      ))}

      <div className="wi-comptoir-wall" aria-hidden="true">
        <span className="wi-comptoir-desk" />
        <LogoMark className="h-16 w-16" />
        <span className="wi-comptoir-name">
          Sole<span>ya</span>
        </span>
        <span className="wi-comptoir-sub">{identity.tagline}</span>
      </div>
    </div>
  );
}
