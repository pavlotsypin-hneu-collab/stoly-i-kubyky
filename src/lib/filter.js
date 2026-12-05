// Чиста логіка фільтра вечорів (ТЗ, розділ 5, US 1.2)

export const TIME_RANGES = [
  { id: 'lt30', label: 'до 30 хв', min: 0, max: 30 },
  { id: '30-60', label: '30–60 хв', min: 31, max: 60 },
  { id: '60-120', label: '60–120 хв', min: 61, max: 120 },
  { id: 'gt120', label: 'понад 120 хв', min: 121, max: Infinity },
];

export const GENRES = ['Стратегія', 'Кооператив', 'Вечірка', 'Карткова'];
export const ANY_GENRE = null;

export const EMPTY_FILTERS = { times: [], players: null, genre: ANY_GENRE, gameId: null };

/**
 * @param {Array} events  вечори (мають gameId)
 * @param {Array} games   каталог ігор
 * @param {{times: string[], players: number|null, genre: string|null, gameId?: string|null}} filters
 * @returns {Array} вечори, що відповідають усім заданим параметрам (між параметрами «І»)
 */
export function filterEvents(events, games, filters = EMPTY_FILTERS) {
  const { times = [], players = null, genre = null, gameId = null } = filters;
  const gameById = new Map(games.map((g) => [g.id, g]));
  const ranges = TIME_RANGES.filter((r) => times.includes(r.id));

  return events.filter((event) => {
    const game = gameById.get(event.gameId);
    if (!game) return false;
    // Конкретна гра (перехід зі сторінки гри)
    if (gameId && event.gameId !== gameId) return false;
    // Час: «АБО» всередині параметра
    if (ranges.length && !ranges.some((r) => game.duration >= r.min && game.duration <= r.max)) return false;
    // Кількість гравців
    if (players != null && !(game.minPlayers <= players && players <= game.maxPlayers)) return false;
    // Жанр
    if (genre && game.genre !== genre) return false;
    return true;
  });
}

// ---- Зміна параметрів фільтра (чисті функції) ----

/** Час: мультивибір — додає або прибирає проміжок. */
export const toggleTime = (filters, id) => ({
  ...filters,
  times: filters.times.includes(id) ? filters.times.filter((t) => t !== id) : [...filters.times, id],
});

/** Кількість гравців: один вибір, повторний клік знімає. */
export const togglePlayers = (filters, n) => ({ ...filters, players: filters.players === n ? null : n });

export const setGenre = (filters, genre) => ({ ...filters, genre });
