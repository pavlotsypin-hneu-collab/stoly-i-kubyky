// Тема: збережений вибір у LocalStorage, інакше системне prefers-color-scheme
import { useEffect, useState } from 'react';
import { getSavedTheme, saveTheme, isThemeKey } from '../data/storage.js';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function useTheme() {
  const [theme, setTheme] = useState(() => getSavedTheme() ?? (media().matches ? 'dark' : 'light'));

  useEffect(() => applyTheme(theme), [theme]);

  useEffect(() => {
    // Поки користувач не обрав тему вручну, слідуємо за системою
    const mq = media();
    const onSystem = (e) => { if (!getSavedTheme()) setTheme(e.matches ? 'dark' : 'light'); };
    const onStorage = (e) => { if (isThemeKey(e.key)) setTheme(getSavedTheme() ?? (mq.matches ? 'dark' : 'light')); };
    mq.addEventListener('change', onSystem);
    window.addEventListener('storage', onStorage);
    return () => { mq.removeEventListener('change', onSystem); window.removeEventListener('storage', onStorage); };
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    setTheme(next);
  };
  return { theme, toggle };
}
