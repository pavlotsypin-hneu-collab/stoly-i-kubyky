// Чиста валідація форми «Новий ігровий вечір» (ТЗ, розділ 5, US 2.1)
import { plural } from './format.js';

export const MIN_LEAD_MS = 60 * 60 * 1000; // не раніше ніж через 1 годину

/** Значення для <input type="datetime-local"> (локальний час). */
export function toLocalInput(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}

export function findGameByTitle(games, title) {
  const t = title.trim().toLocaleLowerCase('uk');
  return t ? games.find((g) => g.title.toLocaleLowerCase('uk') === t) ?? null : null;
}

/**
 * @param {{gameTitle: string, startAt: string, seats: string}} values
 * @returns {Record<string, string>} поле → текст помилки (порожній об'єкт, якщо все гаразд)
 */
export function validateEventForm(values, games, now = new Date()) {
  const errors = {};
  const game = findGameByTitle(games, values.gameTitle);

  if (!values.gameTitle.trim()) errors.gameTitle = 'Оберіть гру';
  else if (!game) errors.gameTitle = 'Оберіть гру з каталогу';

  if (!values.startAt) errors.startAt = 'Вкажіть дату й час початку';
  else {
    const start = new Date(values.startAt);
    if (Number.isNaN(start.getTime())) errors.startAt = 'Вкажіть дату й час початку';
    else if (start.getTime() - now.getTime() < MIN_LEAD_MS) errors.startAt = 'Дата початку має бути в майбутньому';
  }

  const raw = String(values.seats).trim();
  if (!raw) errors.seats = 'Вкажіть кількість місць';
  else if (!/^\d+$/.test(raw)) errors.seats = 'Введіть ціле число';
  else if (game) {
    const n = Number(raw);
    if (n > game.maxPlayers) errors.seats = `Для цієї гри максимум ${game.maxPlayers} ${plural(game.maxPlayers, ['місце', 'місця', 'місць'])}`;
    else if (n < game.minPlayers) errors.seats = `Для цієї гри мінімум ${game.minPlayers} ${plural(game.minPlayers, ['місце', 'місця', 'місць'])}`;
  }

  return errors;
}

/** Створює об'єкт вечора з валідних значень форми. */
export function buildEvent(values, game, organizerId) {
  const start = new Date(values.startAt);
  const end = new Date(start.getTime() + game.duration * 60000);
  const [date, startTime] = values.startAt.split('T');
  const p = (n) => String(n).padStart(2, '0');
  return {
    id: `e-${Date.now().toString(36)}`,
    gameId: game.id,
    date,
    startTime,
    endTime: `${p(end.getHours())}:${p(end.getMinutes())}`,
    clubId: null,
    tableId: null,
    seats: Number(values.seats),
    organizerId,
    participants: [organizerId], // організатор автоматично займає місце
    queue: [],
    description: values.description.trim(),
  };
}

/**
 * Які помилки показувати: лише для полів, яких торкнулися.
 * Гра — перше обов'язкове поле, тож її помилку видно, щойно почали заповнювати будь-що.
 */
export function visibleErrors(errors, touched) {
  const anyTouched = Object.values(touched).some(Boolean);
  const out = {};
  for (const [f, msg] of Object.entries(errors)) {
    if (touched[f] || (f === 'gameTitle' && anyTouched)) out[f] = msg;
  }
  return out;
}

export const minStartInput = (now = new Date()) => toLocalInput(new Date(now.getTime() + MIN_LEAD_MS));
