import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { resetDemoData } from '../data/storage.js';
import { useCurrentUser, logout } from '../lib/auth.js';
import { useTheme } from '../lib/theme.js';
import { ROLE_LABELS } from '../lib/format.js';
import Avatar from './Avatar.jsx';
import Notifications from './Notifications.jsx';

const NAV = [
  { to: '/events', label: 'Вечори' },
  { to: '/catalog', label: 'Каталог' },
  { to: '/clubs', label: 'Клуби' },
];

const navClass = ({ isActive }) =>
  `block rounded-button px-4 py-3 text-body transition-colors ${
    isActive ? 'bg-accent-2 font-semibold text-primary' : 'text-primary hover:bg-page'
  }`;

function useNav() {
  const user = useCurrentUser();
  return user?.role === 'owner' ? [...NAV, { to: '/my-club', label: 'Мій клуб' }] : NAV;
}

function Logo({ small = false }) {
  return (
    <NavLink to="/events" className="flex items-center gap-3">
      <span className={`flex items-center justify-center rounded-button bg-btn text-small text-onbutton ${small ? 'h-9 w-9' : 'h-10 w-10'}`}>СК</span>
      <span className={`${small ? 'text-sub' : 'text-h3'} text-primary`}>Столи й Кубики</span>
    </NavLink>
  );
}

/** Ім'я, роль і дії користувача. Використовується в боковому меню й у мобільній шапці. */
function UserActions({ theme, onDone }) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const onReset = () => {
    if (confirm('Скинути всі демо-дані до початкового стану?')) resetDemoData();
    onDone?.();
  };
  const link = 'text-left text-label text-btn hover:underline';
  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={user?.name} />
        <div className="min-w-0">
          <div className="truncate text-label text-primary">{user ? user.name : 'Гість'}</div>
          <div className="text-caption text-secondary">
            {user ? `${ROLE_LABELS[user.role] ?? ''} · ${user.city}` : 'Не авторизовано'}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-col items-start gap-2">
        {user ? (
          <button type="button" onClick={() => { logout(); onDone?.(); navigate('/events'); }} className={link}>Вийти</button>
        ) : (
          <Link to="/login" onClick={onDone} className={link}>Увійти</Link>
        )}
        <button
          type="button"
          role="switch"
          aria-checked={theme.theme === 'dark'}
          onClick={theme.toggle}
          className="flex items-center gap-2 text-caption text-secondary hover:text-primary"
        >
          <span className={`relative inline-block h-5 w-9 rounded-chip border border-line transition-colors ${theme.theme === 'dark' ? 'bg-btn' : 'bg-page'}`} aria-hidden="true">
            <span className={`absolute top-0.5 h-3.5 w-3.5 rounded-full transition-[left] duration-200 ${theme.theme === 'dark' ? 'left-[18px] bg-onbutton' : 'left-0.5 bg-secondary'}`} />
          </span>
          Темна тема
        </button>
        <button type="button" onClick={onReset} className="text-caption text-secondary hover:text-primary hover:underline">
          Скинути демо-дані
        </button>
      </div>
    </>
  );
}

function MobileHeader({ theme }) {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const panelRef = useRef(null);

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => !panelRef.current?.parentElement.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [open]);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line-disabled bg-surface px-4 py-2 md:hidden">
      <Logo small />
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-user-menu"
          aria-label="Меню користувача"
          className="rounded-full"
        >
          <Avatar name={user?.name} />
        </button>
        {open && (
          <div id="mobile-user-menu" ref={panelRef} className="absolute right-0 top-12 w-64 rounded-card border border-line-disabled bg-surface p-4 shadow-lg animate-toast-in">
            <UserActions theme={theme} onDone={() => setOpen(false)} />
          </div>
        )}
      </div>
    </header>
  );
}

export default function Layout() {
  const nav = useNav();
  const theme = useTheme();
  return (
    <div className="min-h-screen bg-page md:flex">
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}
        className="sr-only z-50 rounded-button bg-btn px-4 py-2 text-label text-onbutton focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Перейти до вмісту
      </a>

      <aside className="hidden w-64 shrink-0 flex-col bg-surface px-6 py-6 md:sticky md:top-0 md:flex md:h-screen">
        <div className="mb-6"><Logo /></div>
        <nav className="flex flex-col gap-2" aria-label="Головне меню">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={navClass}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="mt-auto pt-6"><UserActions theme={theme} /></div>
      </aside>

      <MobileHeader theme={theme} />

      <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 pb-28 pt-5 outline-none sm:pt-6 md:px-6 md:pb-10 lg:px-8">
        <Notifications />
        <Outlet />
      </main>

      {/* Мобільна нижня панель навігації */}
      <nav
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line-disabled bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Головне меню"
      >
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) =>
              `flex min-w-0 flex-1 items-center justify-center px-1 py-4 text-center text-label transition-colors ${
                isActive ? 'bg-accent-2 font-semibold text-primary' : 'text-secondary hover:text-primary'
              }`
            }
          >
            <span className="truncate">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
