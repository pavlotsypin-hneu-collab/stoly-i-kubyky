import { initials } from '../lib/format.js';

export default function Avatar({ name }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-2 text-label text-primary" aria-hidden="true">
      {name ? initials(name) : 'Г'}
    </div>
  );
}
