import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getEvents, getGames, getClubs } from '../data/storage.js';
import { freeSeats } from '../lib/booking.js';
import EventCard from '../components/EventCard.jsx';
import Button from '../components/Button.jsx';
import Toast from '../components/Toast.jsx';
import NotFound from '../components/NotFound.jsx';

export default function EventPublishedPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const event = useStore(getEvents).find((e) => e.id === id);
  const game = useStore(getGames).find((g) => g.id === event?.gameId);
  const club = useStore(getClubs).find((c) => c.id === event?.clubId);

  if (!event || !game) {
    return <NotFound title="Вечір не знайдено" back="/events" backLabel="Усі вечори" />;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/events" className="text-label text-btn hover:underline">‹ Усі вечори</Link>
      <h1 className="mt-2 text-h1 text-primary">Вечір опубліковано</h1>
      <p className="mt-2 text-small text-secondary">Картка вже у стрічці — гравці можуть займати місця</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <Toast title="Вечір опубліковано">
              Ви записані як організатор. Вільних місць: {freeSeats(event)} з {event.seats}.
          </Toast>
          <EventCard
            event={event}
            game={game}
            club={club}
            action={<Button className="mt-4" onClick={() => navigate('/events')}>Переглянути у стрічці</Button>}
          />
        </div>

        <section className="self-start rounded-card border border-line-disabled bg-surface p-6">
          <h2 className="text-h3 text-primary">{event.tableId ? 'Стіл заброньовано' : 'Забронюйте стіл'}</h2>
          <p className="mt-4 text-body text-secondary">
            Оберіть клуб-партнер і вільний стіл на {event.seats} або більше місць.
          </p>
          <Button className="mt-5 w-full" onClick={() => navigate(`/clubs?event=${event.id}`)}>Забронювати стіл</Button>
        </section>
      </div>
    </div>
  );
}
