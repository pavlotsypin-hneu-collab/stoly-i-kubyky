import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import EveningsPage from './pages/EveningsPage.jsx';
import EventPage from './pages/EventPage.jsx';
import Placeholder from './pages/Placeholder.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import GamePage from './pages/GamePage.jsx';
import NewEventPage from './pages/NewEventPage.jsx';
import ClubsPage from './pages/ClubsPage.jsx';
import MyClubPage from './pages/MyClubPage.jsx';
import BookTablePage from './pages/BookTablePage.jsx';
import BookingDonePage from './pages/BookingDonePage.jsx';
import EventPublishedPage from './pages/EventPublishedPage.jsx';
import RequireRole from './components/RequireRole.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/events" replace />} />
        <Route path="/events" element={<EveningsPage />} />
        <Route path="/events/:id" element={<EventPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/games/:id" element={<GamePage />} />
        <Route path="/clubs" element={<ClubsPage />} />
        <Route path="/clubs/:clubId/book" element={<RequireRole roles={['organizer']}><BookTablePage /></RequireRole>} />
        <Route path="/bookings/:id" element={<RequireRole roles={['organizer']}><BookingDonePage /></RequireRole>} />
        <Route path="/events/new" element={<RequireRole roles={['organizer']}><NewEventPage /></RequireRole>} />
        <Route path="/events/:id/published" element={<RequireRole roles={['organizer']}><EventPublishedPage /></RequireRole>} />
        <Route path="/my-club" element={<RequireRole roles={['owner']}><MyClubPage /></RequireRole>} />
        <Route path="*" element={<Placeholder title="Сторінку не знайдено" />} />
      </Route>
    </Routes>
  );
}
