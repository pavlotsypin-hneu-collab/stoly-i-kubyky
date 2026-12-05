import { useMemo, useRef, useState } from 'react';
import { useStore } from '../data/useStore.js';
import { getClubs, getBookings, getEvents, dateFromOffset } from '../data/storage.js';
import { useCurrentUser } from '../lib/auth.js';
import { validateTable, saveTable, deleteTable, setTableActive, ownedClub, tableRows, lockedTableNumbers, MIN_CAPACITY, MAX_CAPACITY } from '../lib/clubTables.js';
import { seatsLabel } from '../lib/tables.js';
import { compactDateTime, joinNames, clubShortName } from '../lib/format.js';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import TextField from '../components/TextField.jsx';
import Toast from '../components/Toast.jsx';

const EMPTY = { name: '', capacity: '' };
const ACTION_LABELS = { activate: 'Активувати', deactivate: 'Деактивувати', delete: 'Видалити' };

export default function MyClubPage() {
  const user = useCurrentUser();
  const clubs = useStore(getClubs);
  const bookings = useStore(getBookings);
  const events = useStore(getEvents);
  const club = ownedClub(clubs, user);

  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [saved, setSaved] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [actionError, setActionError] = useState(null);
  const nameRef = useRef(null);
  const today = dateFromOffset(0);

  const errors = useMemo(
    () => (club ? validateTable(values, club, editingId, bookings, events, today) : {}),
    [values, club, editingId, bookings, events, today]
  );

  if (!club) {
    return (
      <div className="mx-auto max-w-6xl">
        <h1 className="text-h1 text-primary">Доступ заборонено</h1>
        <p className="mt-4 text-body text-secondary">За вашим обліковим записом не закріплено клуб.</p>
      </div>
    );
  }

  const shortName = clubShortName(club.name);
  const valid = Object.keys(errors).length === 0;
  const rows = tableRows(club, bookings, today);
  const locked = lockedTableNumbers(rows);

  const startNew = () => {
    setEditingId(null); setValues(EMPTY); setTouched({}); setSaved(null);
    nameRef.current?.focus();
  };
  const startEdit = (t) => {
    setEditingId(t.id); setValues({ name: t.name, capacity: String(t.capacity) }); setTouched({}); setSaved(null);
    nameRef.current?.focus();
  };
  const touch = (f) => setTouched((t) => ({ ...t, [f]: true }));
  const bind = (f) => ({
    value: values[f],
    onChange: (e) => { setValues((v) => ({ ...v, [f]: e.target.value })); touch(f); setSaved(null); },
    onBlur: () => touch(f),
    error: touched[f] ? errors[f] : undefined,
  });
  const runAction = (action, t) => {
    if (action === 'activate') setTableActive(club.id, t.id, true);
    else if (action === 'deactivate') setTableActive(club.id, t.id, false);
    else { setActionError(null); setToDelete(t); }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const res = saveTable(club.id, editingId, values);
    if (!res.ok) { setTouched({ name: true, capacity: true }); return; }
    setSaved(editingId ? 'Зміни збережено' : `Стіл «${values.name.trim()}» додано`);
    setEditingId(null); setValues(EMPTY); setTouched({});
  };

  const confirmDelete = () => {
    const res = deleteTable(club.id, toDelete.id);
    if (!res.ok) setActionError(res.error);
    if (editingId === toDelete.id) startNew();
    setToDelete(null);
  };

  const link = 'text-label text-btn hover:underline';

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-h1 text-primary">Столи клубу «{shortName}»</h1>
          <p className="mt-2 text-small text-secondary">Зміни одразу бачать організатори</p>
        </div>
        <Button onClick={startNew} className="px-6">Додати стіл</Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <section className="overflow-x-auto rounded-card border border-line-disabled bg-surface p-6">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="text-label text-primary">
                  <th className="pb-3 font-medium">Назва</th>
                  <th className="pb-3 font-medium">Місткість</th>
                  <th className="pb-3 font-medium">Бронювання</th>
                  <th className="pb-3 font-medium">Дії</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ table: t, next, actions }) => (
                  <tr key={t.id} className={`text-body ${t.active ? 'text-primary' : 'text-disabled'} ${editingId === t.id ? 'bg-page' : ''}`}>
                    <td className="py-3 pr-4">{t.name}{!t.active && <span className="ml-2 text-caption">(деактивовано)</span>}</td>
                    <td className="py-3 pr-4">{seatsLabel(t.capacity)}</td>
                    <td className="py-3 pr-4">{next ? compactDateTime(next.date, next.startTime) : 'Немає'}</td>
                    <td className="whitespace-nowrap py-3">
                      {[['edit', 'Змінити', () => startEdit(t)], ...actions.map((a) => [a, ACTION_LABELS[a], () => runAction(a, t)])].map(([key, label, onClick], i) => (
                        <span key={key}>
                          {i > 0 && <span className="text-btn"> · </span>}
                          <button type="button" className={link} onClick={onClick}>{label}</button>
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={4} className="py-3 text-body text-secondary">Столів ще немає. Додайте перший.</td></tr>}
              </tbody>
            </table>
          </section>

          {locked.length > 0 && (
            <Toast tone="warning" title="Стіл із бронюваннями не можна видалити">
              Для {locked.length > 1 ? 'столів' : 'столу'} {joinNames(locked)} доступна лише деактивація — нові бронювання на {locked.length > 1 ? 'них' : 'нього'} стануть неможливими.
            </Toast>
          )}
          {actionError && <p role="alert" className="text-small text-error">{actionError}</p>}
        </div>

        <form onSubmit={onSubmit} noValidate className="self-start rounded-card border border-line-disabled bg-surface p-6">
          <h2 className="text-h3 text-primary">{editingId ? 'Редагування столу' : 'Новий стіл'}</h2>
          <TextField id="t-name" ref={nameRef} className="mt-5" label="Назва або номер" hint="Унікальна в межах клубу" {...bind('name')} />
          <TextField id="t-cap" className="mt-5" label="Місткість" type="number" inputMode="numeric" min={MIN_CAPACITY} max={MAX_CAPACITY}
            hint={`Від ${MIN_CAPACITY} до ${MAX_CAPACITY} місць`} {...bind('capacity')} />

          <Button type="submit" disabled={!valid} variant={valid ? 'primary' : 'done'} className="mt-5 w-full disabled:cursor-not-allowed">
            Зберегти стіл
          </Button>
          {editingId && <button type="button" onClick={startNew} className={`mt-3 ${link}`}>Скасувати редагування</button>}
          {saved && <p role="status" className="mt-3 text-small text-primary">{saved}</p>}
        </form>
      </div>

      {toDelete && (
        <Modal
          title={`Видалити «${toDelete.name}»?`}
          onClose={() => setToDelete(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setToDelete(null)}>Скасувати</Button>
              <Button className="!bg-danger !text-danger-text hover:opacity-90" onClick={confirmDelete}>Видалити</Button>
            </>
          }
        >
          Стіл зникне зі списку клубу, і організатори не зможуть його бронювати. Цю дію не можна скасувати.
        </Modal>
      )}
    </div>
  );
}
