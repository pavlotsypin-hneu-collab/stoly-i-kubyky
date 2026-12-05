import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getGames } from '../data/storage.js';
import { useCurrentUser } from '../lib/auth.js';
import { validateEventForm, findGameByTitle, visibleErrors, minStartInput } from '../lib/eventForm.js';
import { publishEvent } from '../lib/publishEvent.js';
import { formatEventDate, gameMeta } from '../lib/format.js';
import Button from '../components/Button.jsx';
import TextField from '../components/TextField.jsx';

const EMPTY = { gameTitle: '', startAt: '', seats: '', description: '' };
const REQUIRED_TOUCHED = { gameTitle: true, startAt: true, seats: true };

export default function NewEventPage() {
  const games = useStore(getGames);
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});

  const game = findGameByTitle(games, values.gameTitle);
  const errors = useMemo(() => validateEventForm(values, games), [values, games]);
  const shown = visibleErrors(errors, touched);
  const valid = Object.keys(errors).length === 0;
  const anyShown = Object.keys(shown).length > 0;

  const touch = (f) => setTouched((t) => ({ ...t, [f]: true }));
  const bind = (f) => ({
    value: values[f],
    onChange: (e) => { setValues((v) => ({ ...v, [f]: e.target.value })); touch(f); },
    onBlur: () => touch(f),
    error: shown[f],
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const res = publishEvent(values, user.id);
    if (res.ok) navigate(`/events/${res.event.id}/published`, { replace: true });
    else setTouched(REQUIRED_TOUCHED);
  };

  const [pDate, pTime] = values.startAt.split('T');

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/events" className="text-label text-btn hover:underline">‹ Усі вечори</Link>
      <h1 className="mt-2 text-h1 text-primary">Новий ігровий вечір</h1>
      <p className="mt-2 text-small text-secondary">Гру обирайте з каталогу — складність і тривалість підставляться автоматично</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <form onSubmit={onSubmit} noValidate className="rounded-card border border-line-disabled bg-surface p-6">
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <TextField id="game" label="Гра" list="catalog-games" autoComplete="off" {...bind('gameTitle')}
              hint={game ? 'Обрано з каталогу' : 'Почніть вводити назву й оберіть зі списку'}>
              <datalist id="catalog-games">{games.map((g) => <option key={g.id} value={g.title} />)}</datalist>
            </TextField>
            <TextField id="startAt" label="Дата й час початку" type="datetime-local" min={minStartInput()}
              hint="Не раніше ніж через 1 годину" {...bind('startAt')} />
            <TextField id="difficulty" label="Складність" readOnly disabled value={game?.difficulty ?? ''} placeholder="—" hint="Підставлено з каталогу" />
            <TextField id="duration" label="Тривалість" readOnly disabled value={game ? `${game.duration} хв` : ''} placeholder="—" hint="Підставлено з каталогу" />
            <TextField id="seats" label="Кількість місць" type="number" inputMode="numeric" min={game?.minPlayers} max={game?.maxPlayers}
              hint={game ? `Від ${game.minPlayers} до ${game.maxPlayers}` : 'Спершу оберіть гру'} {...bind('seats')} />
            <TextField id="description" as="textarea" rows={2} maxLength={500} label="Опис" hint="Необов'язково"
              value={values.description} onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))} />
          </div>

          <p className="mt-6 text-small text-secondary">Ви автоматично займете одне місце за столом.</p>
          <Button type="submit" variant={valid ? 'primary' : 'done'} disabled={!valid} className="mt-4 w-full disabled:cursor-not-allowed">
            Опублікувати вечір
          </Button>
          {!valid && anyShown && <p className="mt-4 text-caption text-error" role="alert">Виправте помилки, щоб опублікувати вечір.</p>}
        </form>

        <aside className="self-start rounded-card border border-line-disabled bg-surface p-6" aria-label="Попередній перегляд">
          <p className="text-label text-primary">Так побачать гравці</p>
          {game ? (
            <>
              <h2 className="mt-4 text-h3 text-primary">{game.title}</h2>
              <p className="mt-3 text-small text-secondary">{gameMeta(game)}</p>
              {pDate && pTime && <p className="mt-4 text-body text-primary">{formatEventDate(pDate, pTime)}</p>}
            </>
          ) : (
            <p className="mt-4 text-small text-secondary">Оберіть гру, щоб побачити картку.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
