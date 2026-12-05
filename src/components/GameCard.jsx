import { Link } from 'react-router-dom';
import { gameMeta } from '../lib/format.js';
import GameCover from './GameCover.jsx';

export default function GameCard({ game, style }) {
  return (
    <article className="flex flex-col rounded-card border border-line-disabled bg-surface p-6 animate-fade-up" style={style}>
      <GameCover title={game.title} className="h-[120px]" />
      <h2 className="mt-6 text-h3 text-primary">{game.title}</h2>
      <p className="mt-3 text-small text-secondary">{gameMeta(game, ['genre', 'players', 'duration'])}</p>
      <Link to={`/games/${game.id}`} className="mt-4 self-start text-label text-btn hover:underline">Правила й відео ›</Link>
    </article>
  );
}
