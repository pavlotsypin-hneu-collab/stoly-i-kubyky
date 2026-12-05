import ProgressBar from './ProgressBar.jsx';

/** Лічильник «Вільно X з Y» з прогрес-баром; зміни оголошуються читачам екрана. */
export default function SeatsCounter({ free, taken, seats, caption = 'Оновлюється в реальному часі' }) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-h2 text-primary" aria-live="polite" aria-atomic="true">Вільно {free} з {seats}</h2>
        <span className="text-caption text-secondary">{caption}</span>
      </div>
      <ProgressBar className="mt-5" value={taken} max={seats} />
    </>
  );
}
