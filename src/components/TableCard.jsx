import { seatsLabel, tableStatusText } from '../lib/tables.js';

/** Картка столу в бронюванні. st — результат tableState(): free | busy | small | inactive. */
export default function TableCard({ table, st, selected, onSelect }) {
  const disabled = st.state !== 'free';
  const dim = st.state === 'busy' || st.state === 'inactive';
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex min-w-0 flex-col break-words rounded-card bg-surface p-5 text-left transition-colors ${
        selected ? 'border-2 border-btn' : 'border border-line-disabled'
      } ${disabled ? 'cursor-not-allowed' : 'hover:border-btn'}`}
    >
      <span className={`text-h3 ${dim ? 'text-disabled' : 'text-primary'}`}>{table.name}</span>
      <span className={`mt-2 text-small ${dim ? 'text-disabled' : 'text-secondary'}`}>{seatsLabel(table.capacity)}</span>
      <span className={`mt-3 text-small ${st.state === 'small' ? 'text-error' : st.state === 'free' ? 'font-semibold text-primary' : 'text-disabled'}`}>
        {tableStatusText(st, selected)}
      </span>
    </button>
  );
}
