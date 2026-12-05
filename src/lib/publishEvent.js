// Публікація нового вечора: повторна валідація в момент натискання і запис у сховище
import { getGames, saveEvent } from '../data/storage.js';
import { validateEventForm, findGameByTitle, buildEvent } from './eventForm.js';

/** @returns {{ok: true, event} | {ok: false, errors}} */
export function publishEvent(values, organizerId, now = new Date()) {
  const games = getGames();
  const errors = validateEventForm(values, games, now);
  if (Object.keys(errors).length) return { ok: false, errors };
  const event = buildEvent(values, findGameByTitle(games, values.gameTitle), organizerId);
  saveEvent(event);
  return { ok: true, event };
}
