export default function FilterChip({ active, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-chip border px-4 py-2 text-small transition-colors ${
        active
          ? 'border-btn bg-btn text-onbutton hover:bg-btn-hover'
          : 'border-line bg-surface text-primary hover:border-btn'
      } ${className}`}
    >
      {children}
    </button>
  );
}
