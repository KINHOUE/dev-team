import { describe, expect, it } from 'vitest';
import { identity } from '../content/site';
import { formatClock, formatSlot, shopStatus, slotForDay } from '../lib/hours';

/** Date UTC pour un jour ISO et une heure locale d'Abidjan (GMT). */
function at(day: number, hour: number, minute = 0): Date {
  // 2026-12-20 est un dimanche (jour 0).
  return new Date(Date.UTC(2026, 11, 20 + day, hour, minute));
}

describe('horaires et statut d’ouverture (Abidjan, GMT)', () => {
  it('les créneaux calculés correspondent aux horaires affichés (identity.hours)', () => {
    const [week, sunday] = identity.hours;
    // Les libellés affichés écrivent « 10h00 » là où l’horloge compacte écrit « 10h ».
    const compact = (label: string) => label.replace(/h00\b/g, 'h');
    expect(formatSlot(1)).toBe(compact(week.time));
    expect(formatSlot(6)).toBe(compact(week.time));
    expect(formatSlot(0)).toBe(compact(sunday.time));
  });

  it('formate les heures rondes sans minutes', () => {
    expect(formatClock(10 * 60)).toBe('10h');
    expect(formatClock(8 * 60 + 30)).toBe('8h30');
    expect(formatClock(19 * 60 + 30)).toBe('19h30');
  });

  it('ouvert en semaine à 10h, fermé avant 8h30 et après 19h30', () => {
    expect(shopStatus(at(3, 10))).toEqual({ open: true, label: 'Ouvert', detail: 'jusqu’à 19h30' });
    const before = shopStatus(at(3, 8, 29));
    expect(before.open).toBe(false);
    expect(before.detail).toBe('ouvre à 8h30');
    const after = shopStatus(at(3, 19, 30));
    expect(after.open).toBe(false);
    expect(after.detail).toBe('ouvre demain à 8h30');
  });

  it('le dimanche suit le créneau 10h – 14h', () => {
    expect(shopStatus(at(0, 11)).open).toBe(true);
    const closed = shopStatus(at(0, 15));
    expect(closed.open).toBe(false);
    expect(closed.detail).toBe('ouvre lundi à 8h30');
  });

  it('le samedi soir annonce l’ouverture du dimanche à 10h', () => {
    const saturdayEvening = shopStatus(at(6, 20));
    expect(saturdayEvening.open).toBe(false);
    expect(saturdayEvening.detail).toBe('ouvre dimanche à 10h');
  });

  it('le créneau dépend du jour (0 = dimanche)', () => {
    expect(slotForDay(0).open).toBe(600);
    expect(slotForDay(1).open).toBe(510);
  });
});
