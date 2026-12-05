import { useMemo, useState } from 'react';
import { useStore } from '../data/useStore.js';
import { getGames } from '../data/storage.js';
import { searchGames } from '../lib/catalog.js';
import { plural } from '../lib/format.js';
import GameCard from '../components/GameCard.jsx';
import TextField from '../components/TextField.jsx';

export default function CatalogPage() {
  const games = useStore(getGames);
  const [query, setQuery] = useState('');
  const found = useMemo(() => searchGames(games, query), [games, query]);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-h1 text-primary">Каталог ігор</h1>
      <p className="mt-2 text-small text-secondary">Базові правила й відеоінструкції до 120 ігор</p>

      <TextField
        id="game-search" className="mt-6" label="Пошук гри" type="search" list="game-titles" autoComplete="off"
        value={query} onChange={(e) => setQuery(e.target.value)} hint="Введіть назву або виберіть гру зі списку"
      >
        <datalist id="game-titles">{games.map((g) => <option key={g.id} value={g.title} />)}</datalist>
      </TextField>

      <p className="sr-only" aria-live="polite">Знайдено {found.length} {plural(found.length, ['гру', 'гри', 'ігор'])}</p>

      {found.length ? (
        <div key={query.trim()} className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {found.map((g, i) => <GameCard key={g.id} game={g} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-card border border-line-disabled bg-surface p-6 text-center">
          <p className="text-sub text-primary">Гру «{query.trim()}» не знайдено</p>
          <button type="button" onClick={() => setQuery('')} className="mt-3 text-label text-btn hover:underline">Очистити пошук</button>
        </div>
      )}
    </div>
  );
}
