import { describe, it, expect } from 'vitest';
import games from '../../data/games.json';
import { validateEventForm, toLocalInput, buildEvent, visibleErrors } from './eventForm.js';
import { publishEvent } from './publishEvent.js';
import { getEventById } from '../data/storage.js';

const NOW = new Date(2026, 11, 5, 12, 0);
const inHours = (h) => toLocalInput(new Date(NOW.getTime() + h * 3600000));
const v = (over) => ({ gameTitle: 'Каркасон', startAt: inHours(24), seats: '5', description: '', ...over });
const validate = (over) => validateEventForm(v(over), games, NOW);

describe('Валідація нового вечора (US 2.1)', () => {
  it('валідна форма — без помилок', () => {
    expect(validate({})).toEqual({});
  });
  it('обов\'язкові поля', () => {
    expect(validate({ gameTitle: '', startAt: '', seats: '' })).toEqual({
      gameTitle: 'Оберіть гру', startAt: 'Вкажіть дату й час початку', seats: 'Вкажіть кількість місць',
    });
  });
  it('гра лише з каталогу; регістр не важливий', () => {
    expect(validate({ gameTitle: 'Монополія' }).gameTitle).toBe('Оберіть гру з каталогу');
    expect(validate({ gameTitle: 'каркасон' })).toEqual({});
  });
  it('кількість місць у межах minPlayers..maxPlayers', () => {
    expect(validate({ seats: '6' }).seats).toBe('Для цієї гри максимум 5 місць');
    expect(validate({ gameTitle: 'Кодові імена', seats: '3' }).seats).toBe('Для цієї гри мінімум 4 місця');
    expect(validate({ seats: '2.5' }).seats).toBe('Введіть ціле число');
  });
  it('дата не раніше ніж через 1 годину', () => {
    expect(validate({ startAt: inHours(-24) }).startAt).toBe('Дата початку має бути в майбутньому');
    expect(validate({ startAt: inHours(0.5) }).startAt).toBe('Дата початку має бути в майбутньому');
    expect(validate({ startAt: inHours(1.1) })).toEqual({});
  });
  it('помилку гри видно, щойно торкнулися будь-якого поля', () => {
    const errors = validate({ gameTitle: '', seats: '' });
    expect(visibleErrors(errors, {})).toEqual({});
    expect(visibleErrors(errors, { seats: true })).toEqual({ gameTitle: 'Оберіть гру', seats: 'Вкажіть кількість місць' });
  });
  it('buildEvent: організатор в учасниках, кінець = початок + тривалість', () => {
    const e = buildEvent(v({ startAt: '2026-12-10T19:00' }), games[0], 'u-olena');
    expect(e.participants).toEqual(['u-olena']);
    expect(e.endTime).toBe('19:35');
    expect(e.clubId).toBeNull();
  });
  it('publishEvent зберігає вечір у сховище', () => {
    const res = publishEvent(v({}), 'u-olena', NOW);
    expect(res.ok).toBe(true);
    expect(getEventById(res.event.id).participants).toEqual(['u-olena']);
  });
});
