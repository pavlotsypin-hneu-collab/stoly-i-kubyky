import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// На GitHub Pages сайт живе за адресою https://<user>.github.io/stoly-i-kubyky/,
// тому для збірки base = '/stoly-i-kubyky/'. Для локальної розробки — корінь.
const REPO = 'stoly-i-kubyky';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? `/${REPO}/` : '/',
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
    setupFiles: ['src/test/setup.js'],
  },
}));
