import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getClubs, getBookings, getEvents, getGames, dateFromOffset } from '../data/storage.js';
import { freeTablesAt, tablesLabel } from '../lib/tables.js';
import { plural, formatEventDate } from '../lib/format.js';
import Toast from '../components/Toast.jsx';
import ClubsMap from '../components/ClubsMap.jsx';

const CHECK_TIME = '19:00';

export default function ClubsPage() {
  const clubs = useStore(getClubs);
  const bookings = useStore(getBookings);
  const events = useStore(getEvents);
  const games = useStore(getGames);
  const [params] = useSearchParams();
  const eventId = params.get('event');
  const event = events.find((e) => e.id === eventId);
  const game = games.find((g) => g.id === event?.gameId);
  const navigate = useNavigate();
  const [active, setActive] = useState(null);
  const today = dateFromOffset(0);

  const open = (clubId) => navigate(`/clubs/${clubId}/book${eventId ? `?event=${eventId}` : ''}`);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-h1 text-primary">Клуби-партнери</h1>
      <p className="mt-2 text-small text-secondary">
        Харків, центр · {clubs.length} {plural(clubs.length, ['клуб', 'клуби', 'клубів'])} поруч
      </p>

      {event && game && (
        <Toast tone="info" compact className="mt-4" title={`Бронюємо стіл для вечора «${game.title}»`}>
          {formatEventDate(event.date, event.startTime)}, {event.seats} гравців. Оберіть клуб.
        </Toast>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        <ul className="flex flex-col gap-4">
          {clubs.map((c, i) => {
            const free = freeTablesAt(c, bookings, today, CHECK_TIME);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => open(c.id)}
                  onMouseEnter={() => setActive(c.id)}
                  onFocus={() => setActive(c.id)}
                  className={`w-full rounded-card border bg-surface p-6 text-left transition-colors hover:border-btn ${active === c.id ? 'border-btn' : 'border-line-disabled'}`}
                >
                  <h2 className="text-h3 text-primary">{i + 1}. {c.name}</h2>
                  <p className="mt-2 text-small text-secondary">{c.address} · {tablesLabel(c.tables.length)}</p>
                  <p className={`mt-2 text-caption ${free ? 'text-primary' : 'text-disabled'}`}>
                    {free
                      ? `Сьогодні вільно ${tablesLabel(free)} о ${CHECK_TIME}`
                      : 'Сьогодні вільних столів немає'}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
        <ClubsMap clubs={clubs} activeId={active} onSelect={open} />
      </div>
      {!eventId && (
        <p className="mt-6 text-small text-secondary">
          Щоб забронювати стіл, спершу <Link to="/events/new" className="text-btn hover:underline">створіть вечір</Link> або оберіть клуб і свій вечір.
        </p>
      )}
    </div>
  );
}
