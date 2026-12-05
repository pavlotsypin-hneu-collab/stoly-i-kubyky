// Хук для кнопок запису: без входу веде на /login і повертає до вечора після входу
import { useNavigate } from 'react-router-dom';
import { useCurrentUser } from './auth.js';

export function useSeatActions(eventId, onResult) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const run = (action) => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${eventId}`, reason: 'join' } });
      return;
    }
    onResult(action(eventId, user.id).code);
  };
  return { user, run };
}
