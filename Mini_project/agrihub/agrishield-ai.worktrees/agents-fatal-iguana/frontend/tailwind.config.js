/** @type {import('tailwindcss').Config} */
export default {
  // Scan all source files so PurgeCSS only includes used classes
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bgBase: 'var(--bg-base)',
        bgSurface: 'var(--bg-surface)',
        bgCard: 'var(--bg-card)',
        bgCardHover: 'var(--bg-card-hover)',
        accentGreen: 'var(--accent-green)',
        accentBright: 'var(--accent-bright)',
        accentGold: 'var(--accent-gold)',
        accentGlow: 'var(--accent-glow)',
        borderSubtle: 'var(--border-subtle)',
        borderFocus: 'var(--border-focus)',
        textPrimary: 'var(--text-primary)',
        textSecondary: 'var(--text-secondary)',
        textMuted: 'var(--text-muted)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
};
