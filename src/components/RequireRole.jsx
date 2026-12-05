import { Navigate, useLocation, Link } from 'react-router-dom';
import { useCurrentUser, hasRole } from '../lib/auth.js';

/**
 * Захищає маршрут: без входу перенаправляє на /login (з поверненням назад),
 * з невідповідною роллю показує «Доступ заборонено». roles не задано — достатньо входу.
 */
export default function RequireRole({ roles, children }) {
  const user = useCurrentUser();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!hasRole(user, roles)) {
    return (
      <div className="mx-auto max-w-6xl">
        <h1 className="text-h1 text-primary">Доступ заборонено</h1>
        <p className="mt-4 text-body text-secondary">Ця сторінка доступна лише для ролі, до якої ваш обліковий запис не належить.</p>
        <Link to="/events" className="mt-4 inline-block text-label text-btn hover:underline">‹ До вечорів</Link>
      </div>
    );
  }
  return children;
}
