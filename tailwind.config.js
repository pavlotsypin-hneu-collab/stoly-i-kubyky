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
        info: 'var(--info)',
        warning: 'var(--warning)',
        badge: { DEFAULT: 'var(--badge-bg)', text: 'var(--badge-text)' },
        cover: { DEFAULT: 'var(--cover-bg)', text: 'var(--cover-text)' },
        video: { DEFAULT: 'var(--video-bg)', text: 'var(--video-text)', btn: 'var(--video-btn-bg)', icon: 'var(--video-btn-icon)' },
        overlay: 'var(--overlay)',
        danger: { DEFAULT: 'var(--danger-bg)', text: 'var(--danger-text)' },
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'toast-in': { from: { opacity: '0', transform: 'translateY(-6px) scale(0.98)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'fade-up': 'fade-up 280ms ease-out both',
        'toast-in': 'toast-in 240ms ease-out both',
        'fade-in': 'fade-in 200ms ease-out both',
      },
      borderRadius: { card: 'var(--radius-card)', button: 'var(--radius-button)', chip: 'var(--radius-chip)' },
    },
  },
  plugins: [],
};
