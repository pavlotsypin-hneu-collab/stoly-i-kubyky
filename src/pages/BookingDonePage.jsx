import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getBookings, getClubs, getEvents, getGames } from '../data/storage.js';
import { seatsLabel } from '../lib/tables.js';
import { shortDate, weekdayLocative } from '../lib/format.js';
import EventCard from '../components/EventCard.jsx';
import Button from '../components/Button.jsx';
import Toast from '../components/Toast.jsx';
import NotFound from '../components/NotFound.jsx';


export default function BookingDonePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useStore(getBookings).find((b) => b.id === id);
  const event = useStore(getEvents).find((e) => e.id === booking?.eventId);
  const game = useStore(getGames).find((g) => g.id === event?.gameId);
  const club = useStore(getClubs).find((c) => c.id === booking?.clubId);
  const table = club?.tables.find((t) => t.id === booking?.tableId);

  if (!booking || !event || !game || !club || !table) {
    return <NotFound title="Бронювання не знайдено" back="/clubs" backLabel="Клуби" />;
  }

  const rows = [
    ['Номер', `№ ${booking.number}`],
    ['Стіл', `${table.name} · ${seatsLabel(table.capacity)}`],
    ['Час', `${shortDate(booking.date)}, ${booking.startTime}–${booking.endTime}`],
    ['Оплата', 'На місці'],
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/clubs" className="text-label text-btn hover:underline">‹ Клуби</Link>
      <h1 className="mt-2 text-h1 text-primary">Стіл заброньовано</h1>
      <p className="mt-2 text-small text-secondary">{club.name} чекає на вас {weekdayLocative(booking.date)}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <Toast title="Бронювання підтверджено">
              {table.name} прив'язано до вечора «{game.title}». Гравці бачать місце проведення на картці.
          </Toast>
          <EventCard event={event} game={game} club={club}
            action={<Button className="mt-4" onClick={() => navigate(`/events/${event.id}`)}>До картки вечора</Button>} />
        </div>
        <section className="self-start rounded-card border border-line-disabled bg-surface p-6">
          <h2 className="text-h3 text-primary">Деталі бронювання</h2>
          <dl className="mt-4 grid grid-cols-[128px_minmax(0,1fr)] gap-x-6 gap-y-4">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-small text-secondary">{k}</dt>
                <dd className="text-body text-primary">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
