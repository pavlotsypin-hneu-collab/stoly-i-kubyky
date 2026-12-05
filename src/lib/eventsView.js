// Підготовка даних вечорів для відображення (чисті функції, без React)
import { TIME_RANGES } from './filter.js';
import { plural, parseDate, clubShortName } from './format.js';
import { freeSeats, userStatus, queuePosition } from './booking.js';

const GENRE_ADJ = { 'Стратегія': 'стратегічних', 'Кооператив': 'кооперативних', 'Вечірка': 'вечіркових', 'Карткова': 'карткових' };

const byStart = (a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime);

/** Вечори від сьогодні, за часом початку. today — YYYY-MM-DD. */
export const upcomingEvents = (events, today) => events.filter((e) => e.date >= today).sort(byStart);

/** Скільки вечорів у найближчі 7 днів, починаючи з today. */
export function countThisWeek(events, today) {
  const start = parseDate(today);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  return events.filter((e) => { const d = parseDate(e.date); return d >= start && d < end; }).length;
}

function timePhrase(times) {
  const ranges = TIME_RANGES.filter((r) => times.includes(r.id));
  if (!ranges.length) return '';
  const max = Math.max(...ranges.map((r) => r.max));
  return max === Infinity ? (ranges.length === 1 ? 'понад 120 хв' : '') : `до ${max} хв`;
}

const playersPhrase = (n) => (n == null ? '' : `для ${n} ${n === 1 ? 'гравця' : 'гравців'}`);

/** «Знайдено 3 гри для 4 гравців до 60 хв» */
export function filterSummary(count, filters) {
  return ['Знайдено', count, plural(count, ['гру', 'гри', 'ігор']), playersPhrase(filters.players), timePhrase(filters.times)]
    .filter((x) => x !== '').join(' ');
}

/** Підказка в порожньому стані. */
export function emptyHint(filters, selectedGame) {
  if (selectedGame) return `Вечорів з грою «${selectedGame.title}» за цими параметрами немає.`;
  const pp = playersPhrase(filters.players);
  return [
    pp && pp[0].toUpperCase() + pp.slice(1),
    timePhrase(filters.times),
    filters.genre ? `${GENRE_ADJ[filters.genre]} ігор немає.` : 'ігор немає.',
    'Збільште час або виберіть інший жанр.',
  ].filter(Boolean).join(' ');
}

/** Інші майбутні вечори того самого клубу. */
export const otherEventsInClub = (events, event, today) =>
  upcomingEvents(events.filter((e) => e.clubId && e.clubId === event.clubId && e.id !== event.id), today);

/** Стан вечора для конкретного користувача (userId може бути null). */
export function seatState(event, userId) {
  return {
    free: freeSeats(event),
    taken: event.participants.length,
    status: userStatus(event, userId),
    position: userId ? queuePosition(event, userId) : 0,
    isOrganizer: !!userId && event.organizerId === userId,
  };
}

/** Учасники для ParticipantsList. */
export function participantsView(event, users, userId) {
  const byId = new Map(users.map((u) => [u.id, u]));
  return {
    participants: event.participants.map((id) => ({
      id,
      name: byId.get(id)?.name ?? 'Невідомий гравець',
      role: id === event.organizerId ? 'Організатор' : 'Гравець',
      isMe: id === userId,
    })),
    queueNames: event.queue.map((id) => byId.get(id)?.name ?? id),
  };
}

/** Місце проведення: { short, full, tableMissing } */
export function placeView(event, club) {
  if (!club) return { short: 'Стіл ще не заброньовано', full: 'Стіл ще не заброньовано', tableMissing: false, clubShort: '' };
  const table = club.tables.find((t) => t.id === event.tableId);
  const tableMissing = !!event.tableId && !table;
  const tablePart = table ? table.name.toLowerCase() : tableMissing ? 'стіл більше недоступний' : '';
  return {
    short: `${club.name}${table ? `, ${tablePart}` : tableMissing ? ` · ${tablePart}` : ''}`,
    full: `${club.name}, ${club.address}${tablePart ? ` · ${tablePart}` : ''}`,
    tableMissing,
    clubShort: clubShortName(club.name),
  };
}
