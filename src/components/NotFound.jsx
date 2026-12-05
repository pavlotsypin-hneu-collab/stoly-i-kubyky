import { Link } from 'react-router-dom';

export default function NotFound({ title, back, backLabel }) {
  return (
    <div className="mx-auto max-w-6xl">
      <Link to={back} className="text-label text-btn hover:underline">‹ {backLabel}</Link>
      <h1 className="mt-4 text-h1 text-primary">{title}</h1>
    </div>
  );
}
