import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getClubs, getBookings, getEvents, getGames, dateFromOffset } from '../data/storage.js';
import { useCurrentUser } from '../lib/auth.js';
import { tableState, seatsLabel } from '../lib/tables.js';
import { bookTable, organizerEventsToBook, canBookFor } from '../lib/bookTable.js';
import { formatEventDate, shortDate, fullDate } from '../lib/format.js';
import Button from '../components/Button.jsx';
import TableCard from '../components/TableCard.jsx';
import TextField from '../components/TextField.jsx';
import Toast from '../components/Toast.jsx';
import NotFound from '../components/NotFound.jsx';

function ChooseEvent({ user, events, games, onChoose }) {
  const mine = organizerEventsToBook(events, user, dateFromOffset(0));
  return (
    <section className="mt-6 rounded-card border border-line-disabled bg-surface p-6">
      {user?.role === 'organizer' && mine.length ? (
        <>
          <h2 className="text-h3 text-primary">Для якого вечора бронюємо?</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {mine.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => onChoose(e.id)} className="text-label text-btn hover:underline">
                  {games.find((g) => g.id === e.gameId)?.title} · {formatEventDate(e.date, e.startTime)} · {e.seats} гравців
                  {e.tableId ? ' (стіл уже є)' : ''}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-body text-secondary">
          Бронювати стіл може організатор для свого вечора.{' '}
          {user?.role === 'organizer' && <Link to="/events/new" className="text-btn hover:underline">Створити вечір</Link>}
        </p>
      )}
    </section>
  );
}

export default function BookTablePage() {
  const { clubId } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const clubs = useStore(getClubs);
  const bookings = useStore(getBookings);
  const events = useStore(getEvents);
  const games = useStore(getGames);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  const club = clubs.find((c) => c.id === clubId);
  const eventId = params.get('event');
  const event = events.find((e) => e.id === eventId);
  const game = games.find((g) => g.id === event?.gameId);

  if (!club) return <NotFound title="Клуб не знайдено" back="/clubs" backLabel="Клуби" />;

  const header = (
    <>
      <Link to={`/clubs${eventId ? `?event=${eventId}` : ''}`} className="text-label text-btn hover:underline">‹ Клуби</Link>
      <h1 className="mt-2 text-h1 text-primary">Бронювання столу</h1>
      <p className="mt-2 text-small text-secondary">{club.name} · {club.address}</p>
    </>
  );

  if (!game || !canBookFor(event, user)) {
    return (
      <div className="mx-auto max-w-6xl">
        {header}
        <ChooseEvent user={user} events={events} games={games} onChoose={(id) => setParams({ event: id })} />
      </div>
    );
  }

  const states = club.tables.map((t) => ({ table: t, st: tableState(t, event, bookings) }));
  const chosen = states.find((s) => s.table.id === selected && s.st.state === 'free')?.table;

  const onBook = () => {
    const res = bookTable(event.id, club.id, chosen.id, user.id);
    if (res.ok) navigate(`/bookings/${res.booking.id}`, { replace: true });
    else { setError(res.error); setSelected(null); }
  };

  return (
    <div className="mx-auto max-w-6xl">
      {header}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div>
          <section className="grid gap-6 rounded-card border border-line-disabled bg-surface p-6 sm:grid-cols-2">
            <TextField id="b-date" label="Дата й час" disabled readOnly value={fullDate(event.date, event.startTime)} hint={`З картки вечора «${game.title}»`} />
            <TextField id="b-seats" label="Кількість гравців" disabled readOnly value={event.seats} hint={`Потрібен стіл від ${seatsLabel(event.seats)}`} />
          </section>

          <h2 className="mt-6 text-h2 text-primary">Столи на {event.startTime}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-4">
            {states.map(({ table, st }) => (
              <TableCard key={table.id} table={table} st={st} selected={selected === table.id}
                onSelect={() => { setSelected(table.id); setError(null); }} />
            ))}
          </div>
          {error && <p role="alert" className="mt-4 text-small text-error">{error}</p>}
        </div>

        <aside className="self-start rounded-card border border-line-disabled bg-surface p-6">
          <h2 className="text-h3 text-primary">Ваше бронювання</h2>
          <dl className="mt-4 grid grid-cols-[128px_minmax(0,1fr)] gap-x-6 gap-y-4">
            <dt className="text-small text-secondary">Стіл</dt>
            <dd className="text-body text-primary">{chosen ? `${chosen.name} · ${seatsLabel(chosen.capacity)}` : 'Оберіть стіл'}</dd>
            <dt className="text-small text-secondary">Час</dt>
            <dd className="text-body text-primary">{shortDate(event.date)}, {event.startTime}–{event.endTime}</dd>
            <dt className="text-small text-secondary">Вечір</dt>
            <dd className="text-body text-primary">{game.title}</dd>
          </dl>
          <Toast tone="info" compact className="mt-4" title="Оплата на місці">Онлайн-оплата з'явиться в наступному релізі.</Toast>
          <Button className="mt-4 w-full disabled:cursor-not-allowed" variant={chosen ? 'primary' : 'done'} disabled={!chosen} onClick={onBook}>
            Забронювати
          </Button>
        </aside>
      </div>
    </div>
  );
}
