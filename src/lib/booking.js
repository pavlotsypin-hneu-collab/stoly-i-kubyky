// Логіка запису на вечір і черги (ТЗ, розділ 5, US 1.3 і 1.4).
// Кожна дія спершу перечитує вечір з LocalStorage, щоб не працювати зі старими даними.
import { getEventById, saveEvent, read, write } from '../data/storage.js';

export const freeSeats = (e) => Math.max(e.seats - e.participants.length, 0);

/** Стан користувача щодо вечора: 'participant' | 'queued' | 'full' | 'open' */
export function userStatus(event, userId) {
  if (event.participants.includes(userId)) return 'participant';
  if ((event.queue ?? []).includes(userId)) return 'queued';
  return freeSeats(event) === 0 ? 'full' : 'open';
}

export const queuePosition = (event, userId) => (event.queue ?? []).indexOf(userId) + 1;

/** @returns {{ok: boolean, code: 'joined'|'already'|'full'|'notfound', event?: object}} */
export function joinEvent(eventId, userId) {
  const event = getEventById(eventId);
  if (!event) return { ok: false, code: 'notfound' };
  if (event.participants.includes(userId)) return { ok: false, code: 'already', event };
  if (freeSeats(event) === 0) return { ok: false, code: 'full', event };
  const updated = {
    ...event,
    participants: [...event.participants, userId],
    queue: (event.queue ?? []).filter((id) => id !== userId),
  };
  saveEvent(updated);
  return { ok: true, code: 'joined', event: updated };
}

/** Скасування участі: перший у черзі автоматично стає учасником і отримує сповіщення. */
export function leaveEvent(eventId, userId) {
  const event = getEventById(eventId);
  if (!event || !event.participants.includes(userId)) return { ok: false, code: 'notfound' };
  let participants = event.participants.filter((id) => id !== userId);
  let queue = [...(event.queue ?? [])];
  let promoted = null;
  if (queue.length && participants.length < event.seats) {
    promoted = queue.shift();
    participants = [...participants, promoted];
  }
  const updated = { ...event, participants, queue };
  saveEvent(updated);
  if (promoted) addNotification(promoted, eventId, "Для вас з'явилось місце");
  return { ok: true, code: 'left', event: updated, promoted };
}

export function joinQueue(eventId, userId) {
  const event = getEventById(eventId);
  if (!event) return { ok: false, code: 'notfound' };
  if (event.participants.includes(userId)) return { ok: false, code: 'already', event };
  // Якщо поки користувач думав, місце звільнилося, одразу записуємо
  if (freeSeats(event) > 0) return joinEvent(eventId, userId);
  const queue = event.queue ?? [];
  if (queue.includes(userId)) return { ok: true, code: 'queued', event };
  const updated = { ...event, queue: [...queue, userId] };
  saveEvent(updated);
  return { ok: true, code: 'queued', event: updated };
}

export function leaveQueue(eventId, userId) {
  const event = getEventById(eventId);
  if (!event) return { ok: false, code: 'notfound' };
  const updated = { ...event, queue: (event.queue ?? []).filter((id) => id !== userId) };
  saveEvent(updated);
  return { ok: true, code: 'unqueued', event: updated };
}

// ---- Сповіщення (зберігаються в LocalStorage, показуються при наступному відкритті) ----

export function addNotification(userId, eventId, text) {
  const list = read('notifications');
  list.push({ id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, userId, eventId, text, read: false, createdAt: new Date().toISOString() });
  write('notifications', list);
}

export const getUnreadNotifications = (userId) => read('notifications').filter((n) => n.userId === userId && !n.read);

export function markNotificationRead(id) {
  write('notifications', read('notifications').map((n) => (n.id === id ? { ...n, read: true } : n)));
}
