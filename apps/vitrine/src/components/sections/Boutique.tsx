import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { identity, osrmDirectionsUrl } from '../../content/site';
import { buildGenericWhatsAppLink, buildTelLink } from '../../lib/whatsapp';
import { Icon } from '../ui/Icon';
import { SectionHeading } from '../ui/SectionHeading';

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

const INFO_CARD = 'rounded-xl border border-border bg-gradient-to-b from-surface-raised to-surface';

/** Marqueur maison (épingle terre cuite, losange crème) — pas d'image externe. */
const markerIcon = L.divIcon({
  className: 'soleya-marker',
  html: `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16 39C16 39 30 23.5 30 14.5C30 6.8 23.7 1 16 1C8.3 1 2 6.8 2 14.5C2 23.5 16 39 16 39Z" style="fill:rgb(var(--ds-accent));stroke:rgb(var(--ds-surface-raised));stroke-width:2.5"/><rect x="11.5" y="10" width="9" height="9" transform="rotate(45 16 14.5)" style="fill:rgb(var(--ds-accent-contrast))"/></svg>`,
  iconSize: [32, 40],
  iconAnchor: [16, 39],
  popupAnchor: [0, -34],
});

/** Repli texte affiché si les tuiles OSM ne chargent pas. */
function MapFallback() {
  return (
    <div
      data-testid="map-fallback"
      className="flex h-full flex-col justify-center gap-3 border border-dashed border-border-strong/60 bg-background p-6 sm:p-8"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-accent-muted">
        <Icon name="pin" className="h-5 w-5" />
      </span>
      <p className="font-serif text-xl font-bold text-text">La carte n’a pas pu être chargée.</p>
      <p className="text-sm leading-relaxed text-text-muted">
        La boutique se trouve à <strong className="font-semibold text-text">{identity.address}</strong>.
      </p>
      <a
        href={osrmDirectionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-touch items-center gap-2 self-start text-sm font-semibold text-accent-muted underline underline-offset-4 hover:text-text"
      >
        <Icon name="external" className="h-4 w-4" />
        Itinéraire sur OpenStreetMap
      </a>
    </div>
  );
}

/** Section « La boutique » : carte Leaflet OSM + coordonnées, horaires, itinéraire. */
export function Boutique() {
  const [mapFailed, setMapFailed] = useState(false);
  const loadedRef = useRef(false);
  const errorsRef = useRef(0);

  useEffect(() => {
    if (mapFailed) return;
    const timer = window.setTimeout(() => {
      if (!loadedRef.current) setMapFailed(true);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [mapFailed]);

  return (
    <section id="boutique" aria-labelledby="boutique-title" className="scroll-mt-24 border-y border-border bg-surface/50 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="boutique-title"
          eyebrow="Nous rendre visite"
          title="La boutique"
          description="Poussez la porte à Angré 8e Tranche : tous les modèles disponibles sont là pour être essayés."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <div
            className="relative h-[380px] overflow-hidden rounded-xl border border-border bg-background sm:h-[460px]"
            data-testid="map-wrapper"
          >
            {mapFailed ? (
              <MapFallback />
            ) : (
              <MapContainer
                center={[identity.map.lat, identity.map.lon]}
                zoom={identity.map.zoom}
                scrollWheelZoom={false}
                className="h-full w-full"
                attributionControl
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution={OSM_ATTRIBUTION}
                  eventHandlers={{
                    tileload: () => {
                      loadedRef.current = true;
                    },
                    tileerror: () => {
                      errorsRef.current += 1;
                      if (errorsRef.current >= 2 && !loadedRef.current) setMapFailed(true);
                    },
                  }}
                />
                <Marker position={[identity.map.lat, identity.map.lon]} icon={markerIcon}>
                  <Popup>
                    <strong>Soleya</strong>
                    <br />
                    Angré 8e Tranche, Rue L112, Cocody
                  </Popup>
                </Marker>
              </MapContainer>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className={`${INFO_CARD} p-5`}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">Adresse</h3>
              <p className="mt-3 flex items-start gap-3 text-sm leading-relaxed text-text">
                <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-accent-muted" />
                <span>
                  {identity.address}
                  <br />
                  <span className="text-text-muted">{identity.country}</span>
                </span>
              </p>
            </div>

            <ul className={`${INFO_CARD} flex flex-col gap-0.5 p-2`}>
              <li>
                <a
                  href={buildTelLink()}
                  className="inline-flex min-h-touch w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-text transition-colors hover:bg-background hover:text-accent-muted"
                >
                  <Icon name="phone" className="h-5 w-5 text-accent-muted" />
                  {identity.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={buildGenericWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-touch w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-text transition-colors hover:bg-background hover:text-accent-muted"
                >
                  <Icon name="whatsapp" className="h-5 w-5 text-accent-muted" />
                  Écrire sur WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${identity.email}`}
                  className="inline-flex min-h-touch w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-text transition-colors hover:bg-background hover:text-accent-muted"
                >
                  <Icon name="mail" className="h-5 w-5 text-accent-muted" />
                  {identity.email}
                </a>
              </li>
            </ul>

            <div className={`${INFO_CARD} p-5`}>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-text">
                <Icon name="clock" className="h-4 w-4 text-accent-muted" />
                Horaires d’ouverture
              </h3>
              <dl className="mt-2 divide-y divide-border text-sm">
                {identity.hours.map((slot) => (
                  <div key={slot.days} className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-text-muted">{slot.days}</dt>
                    <dd className="font-semibold text-text tabular-nums">{slot.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <a
              href={osrmDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-accent-contrast shadow-[0_8px_24px_-10px] shadow-accent transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Itinéraire sur OpenStreetMap
              <Icon name="external" className="h-4 w-4" />
            </a>
            <p className="text-xs leading-relaxed text-text-muted">
              La carte est fournie par OpenStreetMap ; sans connexion, l’adresse et le lien d’itinéraire restent
              accessibles.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
