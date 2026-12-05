// Бронювання столу: перечитує дані перед записом, пише в bookings і прив'язує стіл до вечора.
import { getEventById, getClubs, getBookings, write, saveEvent } from '../data/storage.js';
import { tableState } from './tables.js';

export function bookTable(eventId, clubId, tableId, userId) {
  const event = getEventById(eventId);
  if (!event) return { ok: false, error: 'Вечір не знайдено' };
  if (event.organizerId !== userId) return { ok: false, error: 'Бронювати стіл може лише організатор вечора' };
  const club = getClubs().find((c) => c.id === clubId);
  const table = club?.tables.find((t) => t.id === tableId);
  if (!table) return { ok: false, error: 'Стіл не знайдено' };

  const bookings = getBookings();
  const { state, busyAt } = tableState(table, event, bookings);
  if (state === 'busy') return { ok: false, error: `Стіл щойно зайняли (з ${busyAt}). Оберіть інший.` };
  if (state === 'small') return { ok: false, error: 'Місткість столу замала' };
  if (state === 'inactive') return { ok: false, error: 'Стіл деактивовано' };

  const [, mm, dd] = event.date.split('-');
  const booking = {
    id: `b-${Date.now().toString(36)}`,
    number: `${dd}${mm}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
    eventId, clubId, tableId,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    payment: 'onsite',
    createdAt: new Date().toISOString(),
  };
  // Попереднє бронювання цього вечора (якщо стіл змінюють) скасовується
  write('bookings', [...bookings.filter((b) => b.eventId !== eventId), booking]);
  saveEvent({ ...event, clubId, tableId });
  return { ok: true, booking };
}

/** Чи може користувач бронювати стіл для цього вечора. */
export const canBookFor = (event, user) => !!event && !!user && event.organizerId === user.id;

/** Майбутні вечори організатора, для яких можна бронювати. */
export const organizerEventsToBook = (events, user, today) =>
  events.filter((e) => e.organizerId === user?.id && e.date >= today);
