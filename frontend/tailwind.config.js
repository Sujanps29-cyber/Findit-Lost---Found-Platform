/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: '#070709',
          deep: '#060609',
          elevated: '#0E0F15',
          card: '#12131B',
          input: '#0E0E13',
        },
        platinum: {
          DEFAULT: '#F5F5F7',
          muted: '#9A9AA8',
          subtle: '#777786',
        },
        champagne: {
          DEFAULT: '#D4A853',
          warm: '#D97706',
        },
      },
      boxShadow: {
        card: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 18px 42px -18px rgba(0, 0, 0, 0.82)',
        elevated: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 28px 70px rgba(0, 0, 0, 0.85)',
        glow: '0 0 36px -12px rgba(56, 189, 248, 0.25)',
      },
      opacity: {
        8: '0.08',
        12: '0.12',
      },
    },
  },
  plugins: [],
};
