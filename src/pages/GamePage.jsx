import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../data/useStore.js';
import { getGames } from '../data/storage.js';
import { plural } from '../lib/format.js';
import { youtubeId } from '../lib/youtube.js';
import Button from '../components/Button.jsx';
import NotFound from '../components/NotFound.jsx';

function Video({ game }) {
  const id = youtubeId(game.videoUrl);
  if (id) {
    return (
      <div className="aspect-video overflow-hidden rounded-card bg-video">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={`Відеоінструкція «${game.videoTitle || game.title}»`}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-6 rounded-card bg-video px-6 text-center" role="img"
      aria-label={`Відеоінструкція «${game.videoTitle}», ${game.videoLength}. Відео ще не додано`}>
      <div className="flex h-[72px] w-[72px] items-center justify-center rounded-button bg-video-btn">
        <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="var(--video-btn-icon)" /></svg>
      </div>
      <p className="text-label text-video-text">
        Відеоінструкція «{game.videoTitle || game.title}»{game.videoLength ? ` · ${game.videoLength}` : ''}
      </p>
    </div>
  );
}

export default function GamePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const game = useStore(getGames).find((g) => g.id === id);

  if (!game) {
    return <NotFound title="Гру не знайдено" back="/catalog" backLabel="Каталог" />;
  }

  const players = `${game.minPlayers}–${game.maxPlayers}`;
  const facts = [
    ['Гравців', players],
    ['Тривалість', `${game.duration} хв`],
    ['Складність', game.difficulty],
    ['Жанр', game.genre],
    ['Вік', game.age],
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/catalog" className="text-label text-btn hover:underline">‹ Каталог</Link>
      <h1 className="mt-2 text-h1 text-primary">{game.title}</h1>
      <p className="mt-2 text-small text-secondary">{game.genre} для {players} гравців</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <Video game={game} />
          <section className="rounded-card border border-line-disabled bg-surface p-6">
            <h2 className="text-h3 text-primary">Базові правила</h2>
            <ol className="mt-4 flex list-decimal flex-col gap-4 pl-5 text-body text-primary">
              {game.rules.map((r, i) => <li key={i}>{r}</li>)}
            </ol>
          </section>
        </div>

        <section className="self-start rounded-card border border-line-disabled bg-surface p-6">
          <h2 className="text-h3 text-primary">Про гру</h2>
          <dl className="mt-4 grid grid-cols-[128px_minmax(0,1fr)] gap-x-6 gap-y-4">
            {facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-small text-secondary">{k}</dt>
                <dd className="text-body text-primary">{v}</dd>
              </div>
            ))}
          </dl>
          <Button className="mt-6 w-full" onClick={() => navigate(`/events?game=${game.id}`)}>
            Знайти вечір з цією грою
          </Button>
        </section>
      </div>
    </div>
  );
}
