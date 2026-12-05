import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatEventDate, gameMeta } from '../lib/format.js';
import { joinEvent, joinQueue } from '../lib/booking.js';
import { seatState, placeView } from '../lib/eventsView.js';
import { useSeatActions } from '../lib/useSeatActions.js';
import ProgressBar from './ProgressBar.jsx';
import Button from './Button.jsx';

const MESSAGES = {
  joined: 'Місце за вами',
  full: 'Вільних місць немає. Можна стати в чергу.',
  queued: 'Ви в черзі',
};

export default function EventCard({ event, game, club, action, className = '', style }) {
  const [message, setMessage] = useState(null);
  const { user, run } = useSeatActions(event.id, setMessage);
  const { free, taken, status, position } = seatState(event, user?.id);
  const place = placeView(event, club);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 3500);
    return () => clearTimeout(t);
  }, [message]);

  return (
    <article className={`flex min-w-0 flex-col rounded-card border border-line-disabled bg-surface p-6 ${className}`} style={style}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-h3 text-primary">
          <Link to={`/events/${event.id}`} className="hover:underline">{game.title}</Link>
        </h3>
        <span className="shrink-0 whitespace-nowrap rounded-md bg-badge px-3 py-0.5 text-caption text-badge-text" aria-live="polite" aria-atomic="true">
          Вільно {free} з {event.seats}
        </span>
      </div>
      <p className="mt-3 text-small text-secondary">{gameMeta(game)}</p>
      <p className="mt-4 text-body text-primary">{formatEventDate(event.date, event.startTime)}</p>
      <p className="mt-4 flex-1 text-small text-secondary">{place.short}</p>
      <ProgressBar className="mt-4" value={taken} max={event.seats} />

      {action}
      {!action && status === 'open' && <Button className="mt-4" onClick={() => run(joinEvent)}>Зайняти місце за столом</Button>}
      {!action && status === 'full' && <Button className="mt-4" variant="secondary" onClick={() => run(joinQueue)}>Стати в чергу</Button>}
      {!action && status === 'participant' && <Button className="mt-4" variant="done" aria-disabled="true">Ви записані</Button>}
      {!action && status === 'queued' && <Button className="mt-4" variant="done" aria-disabled="true">Ви {position}-й у черзі</Button>}

      <p className="mt-2 min-h-[16px] text-caption text-secondary" aria-live="polite">
        {message && <span key={message} className="inline-block animate-toast-in">{MESSAGES[message]}</span>}
      </p>
    </article>
  );
}
