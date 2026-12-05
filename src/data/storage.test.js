import { describe, it, expect } from 'vitest';
import { initStorage, getEvents, getClubs, getBookings, resetDemoData, dateFromOffset } from './storage.js';

describe('Шар даних: крайні випадки', () => {
  it('порожній LocalStorage → демо-дані, dayOffset перетворено на дату', () => {
    const e = getEvents().find((x) => x.id === 'e1');
    expect(e.date).toBe(dateFromOffset(2));
    expect(e).not.toHaveProperty('dayOffset');
  });
  it('пошкоджений JSON не кидає виняток і відновлюється при запуску', () => {
    localStorage.setItem('sik:events', '{oops');
    expect(getEvents()).toEqual([]);
    initStorage();
    expect(getEvents()).toHaveLength(5);
  });
  it('не-масив читається як порожній список', () => {
    localStorage.setItem('sik:clubs', '{"a":1}');
    expect(getClubs()).toEqual([]);
  });
  it('битий запис вечора нормалізується', () => {
    localStorage.setItem('sik:events', JSON.stringify([{ id: 'z', gameId: 'dixit', date: '2030-01-01' }, null, 5]));
    const [e, ...rest] = getEvents();
    expect(rest).toHaveLength(0);
    expect(e.participants).toEqual([]);
    expect(e.queue).toEqual([]);
  });
  it('resetDemoData повертає початковий стан', () => {
    localStorage.setItem('sik:bookings', '[]');
    resetDemoData();
    expect(getBookings().length).toBeGreaterThan(0);
  });
});
