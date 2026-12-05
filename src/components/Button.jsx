const VARIANTS = {
  primary: 'bg-btn text-onbutton hover:bg-btn-hover',
  secondary: 'border border-btn bg-surface text-btn hover:bg-page',
  done: 'bg-btn-disabled text-disabled cursor-default',
};

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded-button px-4 py-3 text-button transition-colors ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
