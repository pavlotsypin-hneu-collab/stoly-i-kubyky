import { Link } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getEvents, getGames } from '../data/storage.js';
import { useCurrentUser } from '../lib/auth.js';
import { getUnreadNotifications, markNotificationRead } from '../lib/booking.js';
import { formatEventDate } from '../lib/format.js';
import Toast from './Toast.jsx';

/** Непрочитані сповіщення поточного користувача (наприклад, «Для вас з'явилось місце»). */
export default function Notifications() {
  const user = useCurrentUser();
  const userId = user?.id;
  const items = useStore(() => (userId ? getUnreadNotifications(userId) : []), [userId]);
  const events = useStore(getEvents);
  const games = useStore(getGames);
  if (!items.length) return null;

  return (
    <div className="mx-auto mb-6 flex max-w-6xl flex-col gap-3">
      {items.map((n) => {
        const ev = events.find((e) => e.id === n.eventId);
        const game = games.find((g) => g.id === ev?.gameId);
        return (
          <Toast
            key={n.id}
            title={n.text}
            action={<button type="button" onClick={() => markNotificationRead(n.id)} className="text-label text-btn hover:underline">Зрозуміло</button>}
          >
            {ev && game && (
              <Link to={`/events/${ev.id}`} className="text-btn hover:underline">
                {game.title} · {formatEventDate(ev.date, ev.startTime)}
              </Link>
            )}
          </Toast>
        );
      })}
    </div>
  );
}
