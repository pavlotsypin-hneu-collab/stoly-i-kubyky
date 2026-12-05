const WEEKDAYS = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

export function parseDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** «Пт, 20 листопада, 19:00» */
export function formatEventDate(iso, time, { year = false, endTime } = {}) {
  const d = parseDate(iso);
  const t = time ? `, ${time}${endTime ? `–${endTime}` : ''}` : '';
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}${year ? ` ${d.getFullYear()}` : ''}${t}`;
}

/** Українська множина: plural(3, ['гра','гри','ігор']) → 'гри' */
export function plural(n, [one, few, many]) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export const ROLE_LABELS = { player: 'Гравець', organizer: 'Організатор', owner: 'Власник клубу' };

const p2 = (n) => String(n).padStart(2, '0');
const WEEKDAY_LOC = ['у неділю', 'у понеділок', 'у вівторок', 'у середу', 'у четвер', "у п'ятницю", 'у суботу'];

/** «Сб, 21.11» */
export function shortDate(iso) {
  const d = parseDate(iso);
  return `${WEEKDAYS[d.getDay()]}, ${p2(d.getDate())}.${p2(d.getMonth() + 1)}`;
}

/** «Пт, 20.11.2026, 19:00» */
export function fullDate(iso, time) {
  return `${shortDate(iso)}.${parseDate(iso).getFullYear()}, ${time}`;
}

/** «Сб 21.11, 17:00» (для таблиць) */
export function compactDateTime(iso, time) {
  return `${shortDate(iso).replace(',', '')}, ${time}`;
}

/** «у п'ятницю» */
export const weekdayLocative = (iso) => WEEKDAY_LOC[parseDate(iso).getDay()];

/** «1, 2 і 3» */
export function joinNames(names) {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} і ${names.at(-1)}`;
}

/** «Клуб «Мипл»» → «Мипл» */
export const clubShortName = (name = '') => name.match(/«(.+)»/)?.[1] ?? name;

export const playersRange = (g) => `${g.minPlayers}–${g.maxPlayers} ${plural(g.maxPlayers, ['гравець', 'гравці', 'гравців'])}`;

/** Рядок параметрів гри: gameMeta(g, ['genre','difficulty','duration','players']) */
export function gameMeta(game, parts = ['genre', 'difficulty', 'duration', 'players']) {
  const map = {
    genre: game.genre,
    difficulty: game.difficulty,
    difficultyFull: `${game.difficulty} складність`,
    duration: `${game.duration} хв`,
    players: playersRange(game),
  };
  return parts.map((p) => map[p]).join(' · ');
}
