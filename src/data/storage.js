// Шар даних: LocalStorage з початковими даними з data/*.json
import gamesSeed from '../../data/games.json';
import clubsSeed from '../../data/clubs.json';
import eventsSeed from '../../data/events.json';
import usersSeed from '../../data/users.json';
import bookingsSeed from '../../data/bookings.json';

const PREFIX = 'sik:';
const INIT_KEY = PREFIX + 'initialized';
export const CHANGE_EVENT = 'sik:change';
export const COLLECTIONS = ['games', 'clubs', 'events', 'users', 'bookings', 'notifications'];

/** Дата у форматі YYYY-MM-DD за локальним часом, зсунута від сьогодні. */
export function dateFromOffset(offset, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function withDate({ dayOffset, ...rest }) {
  return { ...rest, date: dateFromOffset(dayOffset ?? 0) };
}

function seedData() {
  return {
    games: gamesSeed,
    clubs: clubsSeed,
    users: usersSeed,
    events: eventsSeed.map(withDate),
    bookings: bookingsSeed.map(withDate),
    notifications: [],
  };
}

function seed() {
  const data = seedData();
  for (const name of COLLECTIONS) {
    localStorage.setItem(PREFIX + name, JSON.stringify(data[name]));
  }
  localStorage.setItem(INIT_KEY, new Date().toISOString());
}

/** Повертає масив або null, якщо в сховищі немає значення чи там пошкоджений JSON / не масив. */
function parseCollection(name) {
  const raw = localStorage.getItem(PREFIX + name);
  if (raw == null) return null;
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

// Нормалізація записів, щоб частково пошкоджені дані не ламали інтерфейс
const NORMALIZERS = {
  events: (list) =>
    list
      .filter((e) => e && typeof e === 'object' && e.id && e.gameId && typeof e.date === 'string')
      .map((e) => ({
        ...e,
        seats: Number(e.seats) > 0 ? Number(e.seats) : 1,
        participants: Array.isArray(e.participants) ? e.participants : [],
        queue: Array.isArray(e.queue) ? e.queue : [],
        startTime: e.startTime || '00:00',
        endTime: e.endTime || e.startTime || '00:00',
      })),
  clubs: (list) =>
    list
      .filter((c) => c && typeof c === 'object' && c.id && c.name)
      .map((c) => ({ ...c, tables: Array.isArray(c.tables) ? c.tables.filter((t) => t && t.id) : [] })),
  games: (list) => list.filter((g) => g && g.id && g.title).map((g) => ({ ...g, rules: Array.isArray(g.rules) ? g.rules : [] })),
};

function notify(name) {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { name } }));
}

/** Завантажує демо-дані лише при першому запуску. */
export function initStorage() {
  if (!localStorage.getItem(INIT_KEY)) {
    seed();
    return;
  }
  // Відновлюємо окремі колекції, якщо їх видалили або JSON пошкоджено
  const data = seedData();
  for (const name of COLLECTIONS) {
    if (parseCollection(name) === null) {
      console.warn(`[storage] Колекцію «${name}» відновлено з демо-даних (порожня або пошкоджена).`);
      localStorage.setItem(PREFIX + name, JSON.stringify(data[name]));
    }
  }
}

/** Скидає всі дані до початкового стану (дати знову рахуються від сьогодні). */
export function resetDemoData() {
  localStorage.removeItem(PREFIX + 'currentUser');
  seed();
  COLLECTIONS.forEach(notify);
  notify('currentUser');
}

export function read(name) {
  const list = parseCollection(name) ?? [];
  return NORMALIZERS[name] ? NORMALIZERS[name](list) : list;
}

export function write(name, value) {
  localStorage.setItem(PREFIX + name, JSON.stringify(value));
  notify(name);
}

export const getGames = () => read('games');
export const getClubs = () => read('clubs');
export const getEvents = () => read('events');
export const getUsers = () => read('users');
export const getBookings = () => read('bookings');
export const getEventById = (id) => getEvents().find((e) => e.id === id) ?? null;

export function saveEvent(event) {
  const events = getEvents();
  const i = events.findIndex((e) => e.id === event.id);
  if (i === -1) events.push(event);
  else events[i] = event;
  write('events', events);
}

// ---- Тема інтерфейсу ----
const THEME_KEY = PREFIX + 'theme';

/** Збережена тема ('light' | 'dark') або null, якщо користувач не обирав. */
export function getSavedTheme() {
  const t = localStorage.getItem(THEME_KEY);
  return t === 'light' || t === 'dark' ? t : null;
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

export const isThemeKey = (key) => key === THEME_KEY;

export function getCurrentUser() {
  const id = localStorage.getItem(PREFIX + 'currentUser');
  return id ? getUsers().find((u) => u.id === id) ?? null : null;
}

export function setCurrentUser(id) {
  if (id) localStorage.setItem(PREFIX + 'currentUser', id);
  else localStorage.removeItem(PREFIX + 'currentUser');
  notify('currentUser');
}

/** Підписка на зміни: у цій вкладці (CustomEvent) і в інших (подія storage). */
export function subscribe(callback) {
  const onLocal = () => callback();
  const onStorage = (e) => {
    if (e.key === null || e.key.startsWith(PREFIX)) callback();
  };
  window.addEventListener(CHANGE_EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}
