export default function ProgressBar({ value, max, className = '' }) {
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className={`h-2 overflow-hidden rounded-full bg-line-disabled ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={`Зайнято ${value} з ${max} місць`}
    >
      <div className="h-full rounded-full bg-btn transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${percent}%` }} />
    </div>
  );
}
