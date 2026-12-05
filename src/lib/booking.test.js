import { describe, it, expect } from 'vitest';
import { getEventById, saveEvent } from '../data/storage.js';
import { joinEvent, leaveEvent, joinQueue, leaveQueue, freeSeats, userStatus, queuePosition, getUnreadNotifications } from './booking.js';

const PAVLO = 'u-pavlo';

describe('Зайняти місце (US 1.3)', () => {
  it('додає в учасники й зменшує вільні місця', () => {
    const before = freeSeats(getEventById('e1'));
    const res = joinEvent('e1', PAVLO);
    expect(res.code).toBe('joined');
    const e = getEventById('e1');
    expect(e.participants).toContain(PAVLO);
    expect(freeSeats(e)).toBe(before - 1);
    expect(userStatus(e, PAVLO)).toBe('participant');
  });
  it('повторний запис — «already», дублікатів немає', () => {
    joinEvent('e1', PAVLO);
    expect(joinEvent('e1', PAVLO).code).toBe('already');
    expect(getEventById('e1').participants.filter((id) => id === PAVLO)).toHaveLength(1);
  });
  it('перечитує сховище: якщо місце зайняли «в іншій вкладці» — full', () => {
    const e = getEventById('e3'); // 3 з 4
    saveEvent({ ...e, participants: [...e.participants, 'u-other'] });
    expect(joinEvent('e3', PAVLO).code).toBe('full');
  });
  it('неіснуючий вечір', () => {
    expect(joinEvent('missing', PAVLO).code).toBe('notfound');
  });
});

describe('Черга (US 1.4)', () => {
  it('при 0 вільних місць стаємо в чергу з позицією', () => {
    expect(userStatus(getEventById('e4'), PAVLO)).toBe('full');
    expect(joinQueue('e4', PAVLO).code).toBe('queued');
    const e = getEventById('e4');
    expect(userStatus(e, PAVLO)).toBe('queued');
    expect(queuePosition(e, PAVLO)).toBe(1);
  });
  it('якщо місце вже звільнилось, joinQueue одразу записує', () => {
    expect(joinQueue('e1', PAVLO).code).toBe('joined');
  });
  it('вихід з черги', () => {
    joinQueue('e4', PAVLO);
    leaveQueue('e4', PAVLO);
    expect(getEventById('e4').queue).toEqual([]);
  });
  it('скасування участі: перший у черзі стає учасником і отримує сповіщення', () => {
    joinQueue('e4', PAVLO);
    joinQueue('e4', 'u-pavlo-2');
    const res = leaveEvent('e4', 'u-olena');
    expect(res.promoted).toBe(PAVLO);
    const e = getEventById('e4');
    expect(e.participants).toContain(PAVLO);
    expect(e.participants).not.toContain('u-olena');
    expect(e.queue).toEqual(['u-pavlo-2']);
    expect(freeSeats(e)).toBe(0);
    const notes = getUnreadNotifications(PAVLO);
    expect(notes).toHaveLength(1);
    expect(notes[0].text).toBe("Для вас з'явилось місце");
  });
  it('скасування при порожній черзі звільняє місце для всіх', () => {
    leaveEvent('e4', 'u-olena');
    const e = getEventById('e4');
    expect(freeSeats(e)).toBe(1);
    expect(e.queue).toEqual([]);
  });
});
