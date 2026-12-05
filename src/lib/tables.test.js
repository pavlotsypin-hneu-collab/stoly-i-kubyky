import { describe, it, expect } from 'vitest';
import { overlaps, tableState } from './tables.js';
import { validateTable, tableRows } from './clubTables.js';

const ev = { id: 'x', date: '2026-12-10', startTime: '19:00', endTime: '21:00', seats: 5 };
const bookings = [{ eventId: 'y', tableId: 't1', date: '2026-12-10', startTime: '18:00', endTime: '19:30' }];
const t = (id, capacity, active = true) => ({ id, name: id, capacity, active });

describe('Перевірка столу (US 2.2)', () => {
  it('перетин інтервалів', () => {
    expect(overlaps('19:00', '21:00', '21:00', '22:00')).toBe(false);
    expect(overlaps('19:00', '21:00', '20:59', '22:00')).toBe(true);
    expect(overlaps('23:00', '01:00', '23:30', '00:30')).toBe(true);
  });
  it('стани столу', () => {
    expect(tableState(t('t1', 6), ev, bookings)).toEqual({ state: 'busy', busyAt: '18:00' });
    expect(tableState(t('t2', 4), ev, bookings).state).toBe('small');
    expect(tableState(t('t3', 6, false), ev, bookings).state).toBe('inactive');
    expect(tableState(t('t3', 6), ev, bookings).state).toBe('free');
  });
  it('власне бронювання вечора не блокує стіл', () => {
    expect(tableState(t('t1', 6), { ...ev, id: 'y' }, bookings).state).toBe('free');
  });
});

describe('Столи клубу (US 3.1)', () => {
  const club = { id: 'c', tables: [t('Стіл 1', 6), t('Стіл 2', 4)] };
  const cb = [{ eventId: 'e', tableId: 'Стіл 1', date: '2026-12-10', startTime: '19:00', endTime: '21:00' }];
  const ce = [{ id: 'e', seats: 5 }];
  it('унікальна назва і місткість 2–12', () => {
    expect(validateTable({ name: 'стіл 2', capacity: '6' }, club, null, [], [], '2026-12-01').name).toBe('Стіл із такою назвою вже існує');
    expect(validateTable({ name: 'Стіл 5', capacity: '15' }, club, null, [], [], '2026-12-01').capacity).toBe('Місткість від 2 до 12');
    expect(validateTable({ name: 'Стіл 2', capacity: '6' }, club, 'Стіл 2', [], [], '2026-12-01')).toEqual({});
  });
  it('не можна зменшити місткість нижче майбутнього бронювання', () => {
    expect(validateTable({ name: 'Стіл 1', capacity: '4' }, club, 'Стіл 1', cb, ce, '2026-12-01').capacity).toMatch(/5 місць/);
  });
  it('стіл із майбутнім бронюванням — лише деактивація', () => {
    const rows = tableRows(club, cb, '2026-12-01');
    expect(rows[0].actions).toEqual(['deactivate']);
    expect(rows[1].actions).toEqual(['delete']);
  });
});
