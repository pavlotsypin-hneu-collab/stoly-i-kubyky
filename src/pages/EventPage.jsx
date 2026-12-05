import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getEvents, getGames, getClubs, getUsers, dateFromOffset } from '../data/storage.js';
import { joinEvent, leaveEvent, joinQueue, leaveQueue, freeSeats } from '../lib/booking.js';
import { seatState, participantsView, placeView, otherEventsInClub } from '../lib/eventsView.js';
import { useSeatActions } from '../lib/useSeatActions.js';
import { formatEventDate, gameMeta } from '../lib/format.js';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import SeatsCounter from '../components/SeatsCounter.jsx';
import ParticipantsList from '../components/ParticipantsList.jsx';
import Toast from '../components/Toast.jsx';
import NotFound from '../components/NotFound.jsx';

const NOTICES = {
  joined: { title: 'Місце за вами', text: 'Вас додано до списку учасників. Нагадаємо за 2 години до початку.' },
  full: { title: 'Вільних місць немає', text: 'Поки ви думали, останнє місце зайняли. Станьте в чергу: щойно місце звільниться, ми запишемо вас автоматично.' },
  already: { title: 'Ви вже записані', text: 'Ви є серед учасників цього вечора.' },
  left: { title: 'Участь скасовано', text: 'Ваше місце звільнено.' },
  queued: { title: 'Ви в черзі', text: 'Щойно місце звільниться, ви автоматично станете учасником.' },
  unqueued: { title: 'Ви вийшли з черги', text: '' },
};

function SeatActions({ event, state, run }) {
  const { status, position, isOrganizer } = state;
  return (
    <div className="mt-4 flex flex-col gap-3">
      {status === 'open' && <Button onClick={() => run(joinEvent)}>Зайняти місце за столом</Button>}
      {status === 'participant' && (
        <>
          <Button variant="done" aria-disabled="true">Ви записані</Button>
          {!isOrganizer && <Button variant="secondary" onClick={() => run(leaveEvent)}>Скасувати участь</Button>}
        </>
      )}
      {status === 'full' && (
        <>
          <p className="text-small text-secondary">Вільних місць немає{event.queue.length ? `, у черзі ${event.queue.length}` : ''}.</p>
          <Button onClick={() => run(joinQueue)}>Стати в чергу</Button>
        </>
      )}
      {status === 'queued' && (
        <>
          <p className="text-body text-primary">Ви <b>{position}-й</b> у черзі (усього {event.queue.length})</p>
          <Button variant="secondary" onClick={() => run(leaveQueue)}>Вийти з черги</Button>
        </>
      )}
    </div>
  );
}

export default function EventPage() {
  const { id } = useParams();
  const events = useStore(getEvents);
  const games = useStore(getGames);
  const clubs = useStore(getClubs);
  const users = useStore(getUsers);
  const [notice, setNotice] = useState(null);
  const { user, run } = useSeatActions(id, setNotice);

  const event = events.find((e) => e.id === id);
  const game = games.find((g) => g.id === event?.gameId);
  if (!event || !game) return <NotFound title="Вечір не знайдено" back="/events" backLabel="Усі вечори" />;

  const uid = user?.id;
  const club = clubs.find((c) => c.id === event.clubId);
  const state = seatState(event, uid);
  const place = placeView(event, club);
  const others = otherEventsInClub(events, event, dateFromOffset(0));
  const organizer = users.find((u) => u.id === event.organizerId);

  const rows = [
    ['Коли', formatEventDate(event.date, event.startTime, { year: true, endTime: event.endTime })],
    ['Де', place.full],
    ['Організатор', organizer?.name ?? '—'],
    ['Опис', event.description || '—'],
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/events" className="text-label text-btn hover:underline">‹ Усі вечори</Link>
      <h1 className="mt-2 text-h1 text-primary">{game.title}</h1>
      <p className="mt-2 text-small text-secondary">{gameMeta(game, ['genre', 'difficultyFull', 'duration', 'players'])}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <Card>
            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-6 gap-y-4 sm:grid-cols-[128px_minmax(0,1fr)]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-small text-secondary">{k}</dt>
                  <dd className="text-body text-primary">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <SeatsCounter free={state.free} taken={state.taken} seats={event.seats} />
            <SeatActions event={event} state={state} run={run} />
          </Card>

          {place.tableMissing && (
            <Toast tone="warning" title="Стіл для цього вечора більше недоступний">
              Клуб прибрав стіл зі списку.{' '}
              {state.isOrganizer
                ? <Link to={`/clubs/${club.id}/book?event=${event.id}`} className="text-btn hover:underline">Забронювати інший стіл ›</Link>
                : 'Організатор обере інший стіл.'}
            </Toast>
          )}

          {notice && NOTICES[notice] && <Toast key={notice} title={NOTICES[notice].title}>{NOTICES[notice].text}</Toast>}
        </div>

        <div className="flex flex-col gap-6">
          <Card><ParticipantsList {...participantsView(event, users, uid)} /></Card>

          {club ? (
            <Card>
              <h2 className="text-h3 text-primary">Інші вечори в «{place.clubShort}»</h2>
              {others.length ? (
                <ul className="mt-4 flex flex-col gap-4">
                  {others.map((e) => {
                    const f = freeSeats(e);
                    return (
                      <li key={e.id}>
                        <Link to={`/events/${e.id}`} className="text-label text-btn hover:underline" onClick={() => setNotice(null)}>
                          {games.find((x) => x.id === e.gameId)?.title} · {formatEventDate(e.date, e.startTime)}
                        </Link>
                        <div className="text-caption text-secondary">Вільно {f} з {e.seats}{f === 0 ? ' · є черга' : ''}</div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-small text-secondary">Інших вечорів поки немає.</p>
              )}
            </Card>
          ) : (
            <Card>
              <h2 className="text-h3 text-primary">Стіл ще не заброньовано</h2>
              {state.isOrganizer ? (
                <Link to={`/clubs?event=${event.id}`} className="mt-4 inline-block text-label text-btn hover:underline">Забронювати стіл ›</Link>
              ) : (
                <p className="mt-4 text-small text-secondary">Організатор ще обирає клуб.</p>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
