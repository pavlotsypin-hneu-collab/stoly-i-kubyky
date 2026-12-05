import { forwardRef } from 'react';

/**
 * Поле форми з підписом, підказкою й помилкою (червона обвідка 2px, текст під полем).
 * as="textarea" для багаторядкового поля; readOnly + disabled для підставлених значень.
 */
const TextField = forwardRef(function TextField({ id, label, hint, error, as = 'input', disabled, className = '', children, ...props }, ref) {
  const Tag = as;
  const state = disabled
    ? 'border border-line-disabled text-disabled'
    : error
      ? 'border-2 border-line-error text-primary'
      : 'border border-line text-primary focus:border-btn';
  return (
    <div className={className}>
      <label htmlFor={id} className="text-label text-primary">{label}</label>
      <Tag
        id={id}
        ref={ref}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={`${id}-msg`}
        className={`mt-2 block w-full rounded-button bg-surface px-4 py-3 text-body outline-none ${state} ${as === 'textarea' ? 'resize-y' : ''}`}
        {...props}
      />
      {children}
      <p id={`${id}-msg`} className={`mt-2 text-caption ${error ? 'text-error' : 'text-secondary'}`}>{error || hint}</p>
    </div>
  );
});

export default TextField;
