import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getEvents, getGames, getClubs, dateFromOffset } from '../data/storage.js';
import { useCurrentUser } from '../lib/auth.js';
import { filterEvents, EMPTY_FILTERS } from '../lib/filter.js';
import { upcomingEvents, countThisWeek, filterSummary, emptyHint } from '../lib/eventsView.js';
import { plural } from '../lib/format.js';
import FilterPanel from '../components/FilterPanel.jsx';
import EventCard from '../components/EventCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function EveningsPage() {
  const events = useStore(getEvents);
  const games = useStore(getGames);
  const clubs = useStore(getClubs);
  const user = useCurrentUser();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchParams, setSearchParams] = useSearchParams();
  const gameId = searchParams.get('game');
  const clearGame = () => setSearchParams({}, { replace: true });
  const resetAll = () => { setFilters(EMPTY_FILTERS); clearGame(); };

  const today = dateFromOffset(0);
  const upcoming = useMemo(() => upcomingEvents(events, today), [events, today]);
  const weekCount = countThisWeek(upcoming, today);
  const result = useMemo(() => filterEvents(upcoming, games, { ...filters, gameId }), [upcoming, games, filters, gameId]);
  const gameById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games]);
  const clubById = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs]);
  const selectedGame = gameId ? gameById.get(gameId) : null;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-h1 text-primary">Ігрові вечори</h1>
          <p className="mt-2 text-small text-secondary">
            Харків · {weekCount} {plural(weekCount, ['вечір', 'вечори', 'вечорів'])} цього тижня
          </p>
        </div>
        {user?.role === 'organizer' && (
          <Link to="/events/new" className="rounded-button bg-btn px-6 py-3 text-button text-onbutton transition-colors hover:bg-btn-hover">
            Створити вечір
          </Link>
        )}
      </header>

      {gameId && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-card border border-line-disabled bg-surface px-6 py-3">
          <span className="text-label text-primary">Гра: {selectedGame?.title ?? gameId}</span>
          <button type="button" onClick={clearGame} className="rounded-chip border border-line px-3 py-1 text-small text-primary hover:border-btn" aria-label="Скинути фільтр за грою">
            Усі ігри ×
          </button>
        </div>
      )}

      <FilterPanel filters={filters} onChange={setFilters} />

      <div aria-live="polite" className="mt-6">
        {result.length ? (
          <>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-label text-primary">{filterSummary(result.length, filters)}</p>
              <p className="text-caption text-secondary">Оновлено без перезавантаження</p>
            </div>
            {/* key за параметрами фільтра — щоб анімація появи спрацьовувала при кожній зміні */}
            <div key={JSON.stringify([filters, gameId])} className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
              {result.map((e, i) => (
                <EventCard key={e.id} event={e} game={gameById.get(e.gameId)} club={clubById.get(e.clubId)}
                  className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} />
              ))}
            </div>
          </>
        ) : (
          <div className="animate-fade-up"><EmptyState hint={emptyHint(filters, selectedGame)} onReset={resetAll} /></div>
        )}
      </div>
    </div>
  );
}
