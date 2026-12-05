/** Обкладинка-заглушка: перша літера назви на лавандовому тлі. */
export default function GameCover({ title, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center rounded-button bg-cover text-h1 text-cover-text ${className}`}
    >
      {title.trim()[0]?.toUpperCase()}
    </div>
  );
}
