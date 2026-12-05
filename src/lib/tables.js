// Чиста логіка доступності столів (ТЗ, розділ 5, US 2.2)
import { plural } from './format.js';

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Інтервали [start, end) перетинаються. Кінець раніше за початок означає «після півночі». */
export function overlaps(aStart, aEnd, bStart, bEnd) {
  const norm = (s, e) => {
    const a = toMin(s);
    let b = toMin(e);
    if (b <= a) b += 24 * 60;
    return [a, b];
  };
  const [a1, a2] = norm(aStart, aEnd);
  const [b1, b2] = norm(bStart, bEnd);
  return a1 < b2 && b1 < a2;
}

/** Бронювання цього столу, що перетинається з інтервалом (крім бронювань вечора exceptEventId). */
export function findConflict(tableId, date, startTime, endTime, bookings, exceptEventId = null) {
  return bookings.find(
    (b) => b.tableId === tableId && b.date === date && b.eventId !== exceptEventId &&
      overlaps(startTime, endTime, b.startTime, b.endTime)
  ) ?? null;
}

/**
 * Стан столу для вечора.
 * @returns {{state: 'free'|'busy'|'small'|'inactive', busyAt?: string}}
 */
export function tableState(table, event, bookings) {
  if (!table.active) return { state: 'inactive' };
  const conflict = findConflict(table.id, event.date, event.startTime, event.endTime, bookings, event.id);
  if (conflict) return { state: 'busy', busyAt: conflict.startTime };
  if (table.capacity < event.seats) return { state: 'small' };
  return { state: 'free' };
}

/** Кількість активних столів клубу, вільних у момент date+time. */
export function freeTablesAt(club, bookings, date, time) {
  const t = toMin(time);
  return club.tables.filter((tb) => {
    if (!tb.active) return false;
    return !bookings.some((b) => {
      if (b.tableId !== tb.id || b.date !== date) return false;
      const s = toMin(b.startTime);
      let e = toMin(b.endTime);
      if (e <= s) e += 24 * 60;
      return s <= t && t < e;
    });
  }).length;
}

export const seatsLabel = (n) => `${n} ${plural(n, ['місце', 'місця', 'місць'])}`;
export const tablesLabel = (n) => `${n} ${plural(n, ['стіл', 'столи', 'столів'])}`;

/** Підпис стану столу для картки. */
export function tableStatusText(st, selected = false) {
  return {
    free: selected ? 'Обрано' : 'Вільний',
    busy: `Зайнятий о ${st.busyAt}`,
    small: 'Місткість столу замала',
    inactive: 'Деактивовано',
  }[st.state];
}
