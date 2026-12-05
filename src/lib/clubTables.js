// Столи клубу: чиста валідація й операції (ТЗ, розділ 5, US 3.1)
import { getClubs, getBookings, getEvents, write, dateFromOffset } from '../data/storage.js';

export const MIN_CAPACITY = 2;
export const MAX_CAPACITY = 12;

/** Майбутні бронювання столу (від сьогодні), за зростанням дати. */
export function futureBookings(tableId, bookings, today = dateFromOffset(0)) {
  return bookings
    .filter((b) => b.tableId === tableId && b.date >= today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

/** Найбільша кількість місць серед майбутніх вечорів на цьому столі (0, якщо бронювань немає). */
export function requiredCapacity(tableId, bookings, events, today) {
  const seatsById = new Map(events.map((e) => [e.id, e.seats]));
  return Math.max(0, ...futureBookings(tableId, bookings, today).map((b) => seatsById.get(b.eventId) ?? 0));
}

/**
 * @param {{name: string, capacity: string|number}} values
 * @param {object} club
 * @param {string|null} editingId  id столу, що редагується (null для нового)
 * @returns {Record<string,string>}
 */
export function validateTable(values, club, editingId, bookings, events, today) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Вкажіть назву або номер столу';
  else if (club.tables.some((t) => t.id !== editingId && t.name.trim().toLocaleLowerCase('uk') === name.toLocaleLowerCase('uk'))) {
    errors.name = 'Стіл із такою назвою вже існує';
  }

  const raw = String(values.capacity).trim();
  const n = Number(raw);
  if (!raw) errors.capacity = 'Вкажіть місткість';
  else if (!/^\d+$/.test(raw) || n < MIN_CAPACITY || n > MAX_CAPACITY) errors.capacity = `Місткість від ${MIN_CAPACITY} до ${MAX_CAPACITY}`;
  else if (editingId) {
    const need = requiredCapacity(editingId, bookings, events, today);
    if (n < need) errors.capacity = `Є бронювання на ${need} місць: місткість не може бути меншою`;
  }
  return errors;
}

function updateClub(clubId, fn) {
  const clubs = getClubs();
  write('clubs', clubs.map((c) => (c.id === clubId ? fn(c) : c)));
}

/** Зберігає новий або змінений стіл. Повторно валідує на свіжих даних. */
export function saveTable(clubId, editingId, values) {
  const club = getClubs().find((c) => c.id === clubId);
  if (!club) return { ok: false, errors: { name: 'Клуб не знайдено' } };
  const errors = validateTable(values, club, editingId, getBookings(), getEvents());
  if (Object.keys(errors).length) return { ok: false, errors };
  const data = { name: values.name.trim(), capacity: Number(values.capacity) };
  updateClub(clubId, (c) => ({
    ...c,
    tables: editingId
      ? c.tables.map((t) => (t.id === editingId ? { ...t, ...data } : t))
      : [...c.tables, { id: `${clubId}-${Date.now().toString(36)}`, ...data, active: true }],
  }));
  return { ok: true };
}

export function setTableActive(clubId, tableId, active) {
  updateClub(clubId, (c) => ({ ...c, tables: c.tables.map((t) => (t.id === tableId ? { ...t, active } : t)) }));
}

/** Видаляє стіл, лише якщо в нього немає майбутніх бронювань. */
export function deleteTable(clubId, tableId) {
  if (futureBookings(tableId, getBookings()).length) {
    return { ok: false, error: 'Стіл має майбутні бронювання: його можна лише деактивувати' };
  }
  updateClub(clubId, (c) => ({ ...c, tables: c.tables.filter((t) => t.id !== tableId) }));
  return { ok: true };
}

// ---- Підготовка даних для сторінки «Мій клуб» ----

/** Клуб, яким володіє користувач (або null). */
export const ownedClub = (clubs, user) => clubs.find((c) => user && c.id === user.clubId && c.ownerId === user.id) ?? null;

/**
 * Рядки таблиці столів: найближче бронювання й доступні дії.
 * actions: 'deactivate' — є майбутні бронювання; 'delete' — немає; для неактивних 'activate' (+ 'delete', якщо можна).
 */
export function tableRows(club, bookings, today) {
  return club.tables.map((table) => {
    const upcoming = futureBookings(table.id, bookings, today);
    const canDelete = upcoming.length === 0;
    const actions = !table.active ? ['activate', ...(canDelete ? ['delete'] : [])] : [canDelete ? 'delete' : 'deactivate'];
    return { table, next: upcoming[0] ?? null, actions };
  });
}

/** Номери столів, які не можна видалити (для пояснювальної плашки): «Стіл 3» → «3». */
export const lockedTableNumbers = (rows) =>
  rows.filter((r) => r.next).map((r) => r.table.name.replace(/^Стіл\s*/i, ''));
