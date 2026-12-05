// Демонстраційна авторизація без сервера: користувачі з data/users.json,
// паролі зберігаються відкритим текстом (лише для демо!).
import { getUsers, getCurrentUser, setCurrentUser } from '../data/storage.js';
import { useStore } from '../data/useStore.js';

export const ROLES = { player: 'player', organizer: 'organizer', owner: 'owner' };

/** @returns {{ok: true, user: object} | {ok: false, field: 'email'|'password', error: string}} */
export function login(email, password) {
  const e = email.trim().toLowerCase();
  if (!e) return { ok: false, field: 'email', error: 'Введіть електронну пошту' };
  if (!/^\S+@\S+\.\S+$/.test(e)) return { ok: false, field: 'email', error: 'Перевірте формат адреси' };
  if (!password) return { ok: false, field: 'password', error: 'Введіть пароль' };
  const user = getUsers().find((u) => u.email.toLowerCase() === e);
  if (!user) return { ok: false, field: 'email', error: 'Користувача з такою поштою не знайдено' };
  if (user.password !== password) return { ok: false, field: 'password', error: 'Неправильний пароль' };
  setCurrentUser(user.id);
  return { ok: true, user };
}

export function logout() {
  setCurrentUser(null);
}

/** Поточний користувач (або null); оновлюється після входу/виходу і в інших вкладках. */
export function useCurrentUser() {
  return useStore(getCurrentUser);
}

export const hasRole = (user, roles) => !!user && (!roles || roles.includes(user.role));
