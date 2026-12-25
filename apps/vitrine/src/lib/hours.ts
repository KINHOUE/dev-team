/**
 * Statut d'ouverture de la boutique — pastille « Ouvert / Fermé » de l'en-tête,
 * comme la pastille « gateway actif » du Cockpit.
 *
 * L'horloge d'Abidjan est en GMT toute l'année (UTC+0, pas d'heure d'été) :
 * on lit donc directement les composantes UTC de la date.
 * Les créneaux ci-dessous reflètent `identity.hours` (test de cohérence dédié) :
 *   Lundi – Samedi : 8h30 – 19h30 · Dimanche : 10h00 – 14h00.
 */

export interface DaySlot {
  /** Ouverture en minutes depuis minuit. */
  open: number;
  /** Fermeture en minutes depuis minuit. */
  close: number;
}

const WEEKDAY: DaySlot = { open: 8 * 60 + 30, close: 19 * 60 + 30 };
const SUNDAY: DaySlot = { open: 10 * 60, close: 14 * 60 };

const DAY_LABELS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'] as const;

/** Créneau d'ouverture pour un jour ISO (0 = dimanche … 6 = samedi). */
export function slotForDay(day: number): DaySlot {
  return day === 0 ? SUNDAY : WEEKDAY;
}

/** « 510 » → « 8h30 », « 600 » → « 10h ». */
export function formatClock(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`;
}

/** Créneau affiché (« 8h30 – 19h30 ») pour un jour donné. */
export function formatSlot(day: number): string {
  const slot = slotForDay(day);
  return `${formatClock(slot.open)} – ${formatClock(slot.close)}`;
}

export interface ShopStatus {
  open: boolean;
  /** « Ouvert » ou « Fermé ». */
  label: string;
  /** Complément : « jusqu'à 19h30 », « ouvre à 8h30 », « ouvre lundi à 8h30 ». */
  detail: string;
}

/** Statut d'ouverture à une date donnée (par défaut : maintenant). */
export function shopStatus(now: Date = new Date()): ShopStatus {
  const day = now.getUTCDay();
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const slot = slotForDay(day);

  if (minutes >= slot.open && minutes < slot.close) {
    return { open: true, label: 'Ouvert', detail: `jusqu’à ${formatClock(slot.close)}` };
  }
  if (minutes < slot.open) {
    return { open: false, label: 'Fermé', detail: `ouvre à ${formatClock(slot.open)}` };
  }
  const nextDay = (day + 1) % 7;
  const next = slotForDay(nextDay);
  // Si le lendemain ouvre à la même heure, « demain » suffit ; sinon on nomme le jour.
  const sameHours = next.open === slot.open;
  return {
    open: false,
    label: 'Fermé',
    detail: sameHours ? `ouvre demain à ${formatClock(next.open)}` : `ouvre ${DAY_LABELS[nextDay]} à ${formatClock(next.open)}`,
  };
}
