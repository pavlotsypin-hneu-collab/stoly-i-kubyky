import { describe, it, expect } from 'vitest';
import games from '../../data/games.json';
import events from '../../data/events.json';
import { filterEvents, EMPTY_FILTERS, toggleTime, togglePlayers } from './filter.js';

const titles = (filters) =>
  filterEvents(events, games, { ...EMPTY_FILTERS, ...filters }).map((e) => games.find((g) => g.id === e.gameId).title);

describe('filterEvents — приклади з ТЗ', () => {
  it('4 гравці + «до 30» і «30–60» → Каркасон, Dixit, Pandemic', () => {
    expect(titles({ players: 4, times: ['lt30', '30-60'] })).toEqual(['Каркасон', 'Dixit', 'Pandemic']);
  });
  it('6 гравців → Dixit, Манчкін', () => {
    expect(titles({ players: 6 })).toEqual(['Dixit', 'Манчкін']);
  });
  it('4 гравці + «30–60» + Кооператив → Pandemic', () => {
    expect(titles({ players: 4, times: ['30-60'], genre: 'Кооператив' })).toEqual(['Pandemic']);
  });
  it('2 гравці + «до 30» + Кооператив → нічого', () => {
    expect(titles({ players: 2, times: ['lt30'], genre: 'Кооператив' })).toEqual([]);
  });
});

describe('filterEvents — загальні правила', () => {
  it('порожній фільтр не обмежує результат', () => {
    expect(titles({})).toHaveLength(events.length);
  });
  it('межі проміжків часу: 30 хв — «до 30», 31 хв — «30–60»', () => {
    const g = [{ id: 'a', duration: 30, minPlayers: 1, maxPlayers: 9, genre: 'X' }, { id: 'b', duration: 31, minPlayers: 1, maxPlayers: 9, genre: 'X' }];
    const ev = [{ id: '1', gameId: 'a' }, { id: '2', gameId: 'b' }];
    expect(filterEvents(ev, g, { times: ['lt30'] }).map((e) => e.id)).toEqual(['1']);
    expect(filterEvents(ev, g, { times: ['30-60'] }).map((e) => e.id)).toEqual(['2']);
  });
  it('фільтр за конкретною грою', () => {
    expect(titles({ gameId: 'dixit' })).toEqual(['Dixit']);
  });
  it('вечір з невідомою грою не показується', () => {
    expect(filterEvents([{ id: 'x', gameId: 'nope' }], games, EMPTY_FILTERS)).toEqual([]);
  });
  it('toggleTime і togglePlayers', () => {
    const f1 = toggleTime(EMPTY_FILTERS, 'lt30');
    expect(f1.times).toEqual(['lt30']);
    expect(toggleTime(f1, 'lt30').times).toEqual([]);
    expect(togglePlayers(togglePlayers(EMPTY_FILTERS, 4), 4).players).toBeNull();
  });
});
