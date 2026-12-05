// Стилізована карта-заглушка без картографічної бібліотеки
const MARKERS = [
  { top: '36%', left: '60%' },
  { top: '54%', left: '86%' },
  { top: '74%', left: '32%' },
  { top: '20%', left: '20%' },
  { top: '88%', left: '70%' },
];
const street = 'absolute bg-line-disabled';

export default function ClubsMap({ clubs, activeId, onSelect }) {
  return (
    <div className="relative h-[420px] overflow-hidden rounded-card border border-line-disabled bg-surface lg:h-full lg:min-h-[640px]" role="img" aria-label="Схема розташування клубів у Харкові">
      {/* квартали й парк */}
      <div className="absolute left-[8%] top-[14%] h-[11%] w-[20%] bg-line-disabled opacity-80" />
      <div className="absolute right-0 top-[9%] h-[20%] w-[26%] bg-page" />
      <div className="absolute inset-x-0 top-[59%] h-[7%] bg-accent-2 opacity-40" />
      {/* вулиці */}
      <div className={`${street} inset-y-0 left-[37%] w-[20px]`} />
      <div className={`${street} inset-y-0 left-[65%] w-[20px]`} />
      <div className={`${street} inset-y-0 left-[91%] w-[20px]`} />
      <div className={`${street} inset-x-0 top-[38%] h-[20px]`} />
      <div className={`${street} inset-x-0 top-[80%] h-[20px]`} />

      <span className="absolute left-6 top-6 text-caption text-secondary">Карта клубів · Харків</span>

      {clubs.map((c, i) => {
        const pos = MARKERS[i % MARKERS.length];
        const short = c.name.match(/«(.+)»/)?.[1] ?? c.name;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect?.(c.id)}
            className="absolute flex -translate-y-1/2 items-center gap-2"
            style={pos}
            aria-label={`${i + 1}. ${c.name}`}
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-full text-label text-onbutton ${activeId === c.id ? 'bg-btn-hover ring-2 ring-accent' : 'bg-btn'}`}>
              {i + 1}
            </span>
            <span className="whitespace-nowrap rounded-button border border-line bg-surface px-3 py-1.5 text-small text-primary">
              {i === 0 ? c.name : short}
            </span>
          </button>
        );
      })}
    </div>
  );
}
