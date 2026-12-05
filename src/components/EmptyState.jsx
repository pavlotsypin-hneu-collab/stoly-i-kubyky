export default function EmptyState({ hint, onReset }) {
  return (
    <section className="flex flex-col items-center rounded-card border border-line-disabled bg-surface px-6 py-6 text-center">
      <div className="flex h-[72px] w-[72px] items-center justify-center rounded-card bg-accent-2 text-h1 text-primary">0</div>
      <h2 className="mt-6 text-h2 text-primary">Ігор за такими параметрами не знайдено</h2>
      {hint && <p className="mt-3 text-body text-secondary">{hint}</p>}
      <button
        type="button"
        onClick={onReset}
        className="mt-5 rounded-button bg-btn px-6 py-3 text-button text-onbutton transition-colors hover:bg-btn-hover"
      >
        Скинути фільтр
      </button>
    </section>
  );
}
