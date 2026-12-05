import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login, useCurrentUser } from '../lib/auth.js';
import Button from '../components/Button.jsx';
import TextField from '../components/TextField.jsx';
import Toast from '../components/Toast.jsx';

export default function LoginPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/events';
  const reason = location.state?.reason;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null); // {field, error}
  const [info, setInfo] = useState(null);

  if (user) return <Navigate to={from} replace />;

  const onSubmit = (e) => {
    e.preventDefault();
    const res = login(email, password);
    if (res.ok) navigate(from, { replace: true });
    else setError(res); // введене не стираємо
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <form onSubmit={onSubmit} noValidate className="w-full max-w-[480px] rounded-card border border-line-disabled bg-surface p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-button bg-btn text-small text-onbutton">СК</span>
          <span className="text-h2 text-primary">Столи й Кубики</span>
        </div>
        <h1 className="mt-6 text-h1 text-primary">Вхід</h1>
        <p className="mt-4 text-body text-secondary">Знайдіть гру, компанію й вільний стіл за кілька хвилин.</p>

        {reason === 'join' && (
          <Toast tone="info" compact className="mt-6" title="Щоб зайняти місце за столом, увійдіть">
            Записатися на вечір можуть лише авторизовані гравці.
          </Toast>
        )}

        <div className="mt-6 flex flex-col gap-5">
          <TextField
            id="email"
            label="Електронна пошта"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(null); }}
            hint="На цю адресу прийдуть підтвердження записів"
            error={error?.field === 'email' ? error.error : null}
            autoFocus
          />
          <TextField
            id="password"
            label="Пароль"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(null); }}
            hint="Пароль від вашого облікового запису"
            error={error?.field === 'password' ? error.error : null}
          />
        </div>

        <Button type="submit" className="mt-6 w-full">Увійти</Button>

        <div className="mt-6 flex flex-wrap justify-between gap-2 text-label">
          <button type="button" className="text-btn hover:underline" onClick={() => setInfo('Реєстрація з\'явиться в наступному релізі. Скористайтеся демо-обліковим записом.')}>
            Зареєструватися
          </button>
          <button type="button" className="text-btn hover:underline" onClick={() => { setEmail('iryna@demo.ua'); setError(null); }}>
            Я власник клубу ›
          </button>
        </div>
        {info && <p className="mt-3 text-caption text-secondary">{info}</p>}

        <div className="mt-6 rounded-button bg-page px-4 py-3 text-caption text-secondary">
          <b className="font-semibold text-primary">Демо-режим:</b> паролі не шифруються й зберігаються в браузері, тому
          не вводьте справжніх даних. Пароль для всіх: <code>demo123</code>.
          <br />Гравець: pavlo@demo.ua · Організатор: olena@demo.ua · Власник клубу: iryna@demo.ua
          <br /><Link to="/events" className="text-btn hover:underline">Переглянути вечори без входу</Link>
        </div>
      </form>
    </div>
  );
}
