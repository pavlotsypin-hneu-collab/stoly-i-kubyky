// Підказка для ШІ: кольори беруться з CSS-змінних у tokens.css,
// тому темна тема працює через атрибут data-theme="dark" на <html>.
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Montserrat', 'system-ui', 'sans-serif'] },
      colors: {
        page: 'var(--bg-page)',
        surface: 'var(--bg-surface)',
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        disabled: 'var(--text-disabled)',
        error: 'var(--text-error)',
        onbutton: 'var(--text-on-button)',
        btn: { DEFAULT: 'var(--button-default)', hover: 'var(--button-hover)', disabled: 'var(--button-disabled)' },
        line: { DEFAULT: 'var(--border-default)', disabled: 'var(--border-disabled)', error: 'var(--border-error)' },
        accent: { DEFAULT: 'var(--accent-primary)', 2: 'var(--accent-secondary)' },
        info: '#2F6DB0',
        warning: '#B7791F',
      },
      borderRadius: { card: '16px', button: '12px' },
    },
  },
  plugins: [],
};
