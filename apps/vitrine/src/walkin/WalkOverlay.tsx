import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { footerMention } from '../content/site';
import { buildGenericWhatsAppLink, buildTelLink } from '../lib/whatsapp';
import { Icon } from '../components/ui/Icon';
import { WALK_FADE, WALK_HINT_LINES, WALK_STOPS } from './walkContent';
import type { WalkStopId } from './walkContent';

type CssVars = CSSProperties & Record<`--${string}`, string | number>;

const PRIMARY_BUTTON =
  'inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-contrast shadow-[0_10px_30px_-12px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const GHOST_BUTTON =
  'inline-flex min-h-touch items-center justify-center gap-2 rounded-lg border border-border-strong/70 bg-surface-raised/80 px-5 text-sm font-semibold text-text transition-colors hover:border-accent-muted hover:text-accent-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const CAPTION_STOPS = WALK_STOPS.filter((stop) => stop.id !== 'comptoir');
const COMPTOIR_STOP = WALK_STOPS.find((stop) => stop.id === 'comptoir') ?? WALK_STOPS[WALK_STOPS.length - 1];

interface WalkOverlayProps {
  activeId: WalkStopId;
  onJump: (anchor: number) => void;
}

/**
 * Surcouche 2D de la visite : légendes d'arrêt, ligne d'appel au scroll, rail
 * de progression cliquable et bloc d'action final (comptoir).
 *
 * Tout ce qui est animé lit var(--wi-p) (écrite par le moteur de scroll) :
 * aucun re-rendu React n'a lieu pendant le défilement, seuls l'arrêt actif
 * (data-active, aria) et le rail sont re-rendus.
 */
export function WalkOverlay({ activeId, onJump }: WalkOverlayProps) {
  return (
    <div className="wi-ui">
      <span className="wi-shade-top" aria-hidden="true" />
      <span className="wi-shade-bottom" aria-hidden="true" />

      {CAPTION_STOPS.map((stop) => {
        const active = activeId === stop.id;
        const vars = { '--a': stop.from, '--b': stop.to, '--f': WALK_FADE } as CssVars;
        return (
          <div
            key={stop.id}
            className="wi-stop"
            data-stop={stop.id}
            data-active={active ? 'true' : 'false'}
            aria-hidden={active ? undefined : true}
            style={vars}
          >
            <p className="wi-kicker">{stop.kicker}</p>
            {stop.id === 'entree' ? (
              <h1 className="wi-title">{stop.title}</h1>
            ) : (
              <p className="wi-title">{stop.title}</p>
            )}
            <p className="wi-text">{stop.text}</p>
          </div>
        );
      })}

      <div className="wi-cue" data-active={activeId === 'entree' ? 'true' : 'false'} aria-hidden={activeId !== 'entree'}>
        <span>Défilez pour entrer</span>
        <svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true">
          <path
            d="M2 2l12 10L26 2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="wi-payoff-wrap">
        <div
          className="wi-stop wi-payoff"
          data-stop={COMPTOIR_STOP.id}
          data-active={activeId === 'comptoir' ? 'true' : 'false'}
          aria-hidden={activeId === 'comptoir' ? undefined : true}
          style={{ '--a': COMPTOIR_STOP.from, '--b': COMPTOIR_STOP.to, '--f': WALK_FADE } as CssVars}
        >
          <p className="wi-kicker">{COMPTOIR_STOP.kicker}</p>
          <h2 className="wi-title">{COMPTOIR_STOP.title}</h2>
          <p className="wi-text">{COMPTOIR_STOP.text}</p>
          <div className="wi-payoff-actions">
            <a
              href={buildGenericWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className={PRIMARY_BUTTON}
            >
              <Icon name="whatsapp" className="h-5 w-5" />
              Commander sur WhatsApp
            </a>
            <Link to="/#collection" className={GHOST_BUTTON}>
              Voir le catalogue
            </Link>
            <a href={buildTelLink()} className={GHOST_BUTTON}>
              <Icon name="phone" className="h-4 w-4" />
              Appeler
            </a>
          </div>
          <p className="wi-payoff-note">{footerMention}</p>
        </div>
      </div>

      <nav className="wi-rail" aria-label="Étapes de la visite">
        {WALK_STOPS.map((stop) => {
          const active = activeId === stop.id;
          return (
            <button
              key={stop.id}
              type="button"
              className="wi-dot"
              data-active={active ? 'true' : 'false'}
              aria-current={active ? 'step' : undefined}
              aria-label={`Aller à l'étape : ${stop.label}`}
              onClick={() => onJump(stop.anchor)}
            >
              <span className="wi-dot-label">{stop.label}</span>
              <span className="wi-dot-mark" aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      <p className="wi-hint">
        {WALK_HINT_LINES[0]}
        <br />
        {WALK_HINT_LINES[1]}
      </p>
    </div>
  );
}
