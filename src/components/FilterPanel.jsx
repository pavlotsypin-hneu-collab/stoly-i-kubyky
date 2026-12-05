import FilterChip from './FilterChip.jsx';
import { TIME_RANGES, GENRES, toggleTime, togglePlayers, setGenre } from '../lib/filter.js';

const PLAYERS = Array.from({ length: 10 }, (_, i) => i + 1);

function Group({ label, children }) {
  return (
    <fieldset>
      <legend className="mb-3 text-label text-primary">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export default function FilterPanel({ filters, onChange }) {
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line-disabled bg-surface p-4 sm:p-6" aria-label="Фільтр вечорів">
      <Group label="Час гри">
        {TIME_RANGES.map((r) => (
          <FilterChip key={r.id} active={filters.times.includes(r.id)} onClick={() => onChange(toggleTime(filters, r.id))}>
            {r.label}
          </FilterChip>
        ))}
      </Group>
      <Group label="Кількість гравців">
        {PLAYERS.map((n) => (
          <FilterChip key={n} className="min-w-[42px] !px-3" active={filters.players === n} onClick={() => onChange(togglePlayers(filters, n))}>
            {n}
          </FilterChip>
        ))}
      </Group>
      <Group label="Жанр">
        <FilterChip active={!filters.genre} onClick={() => onChange(setGenre(filters, null))}>Будь-який</FilterChip>
        {GENRES.map((g) => (
          <FilterChip key={g} active={filters.genre === g} onClick={() => onChange(setGenre(filters, g))}>{g}</FilterChip>
        ))}
      </Group>
    </section>
  );
}
