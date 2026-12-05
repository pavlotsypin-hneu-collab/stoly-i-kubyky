/** Пошук гри за назвою без урахування регістру. */
export function searchGames(games, query) {
  const q = query.trim().toLocaleLowerCase('uk');
  return q ? games.filter((g) => g.title.toLocaleLowerCase('uk').includes(q)) : games;
}
