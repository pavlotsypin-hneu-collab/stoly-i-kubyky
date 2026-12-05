const TONES = {
  success: 'border-l-4 border-l-accent',
  warning: 'border-l-4 border-l-warning',
  info: 'border-l-[6px] border-l-info',
};

/** Повідомлення з кольоровою смужкою зліва; оголошується читачам екрана (role=status). */
export default function Toast({ title, children, tone = 'success', action, compact = false, className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-toast-in border border-line-disabled bg-surface ${TONES[tone]} ${
        compact ? 'rounded-button px-6 py-3' : 'rounded-card px-6 py-4'
      } ${action ? 'flex flex-wrap items-center justify-between gap-3' : ''} ${className}`}
    >
      <div>
        {title && <div className="text-label text-primary">{title}</div>}
        {children && <div className="mt-1 text-small text-secondary">{children}</div>}
      </div>
      {action}
    </div>
  );
}
