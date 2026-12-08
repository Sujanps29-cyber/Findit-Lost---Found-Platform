/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        canvas: {
          DEFAULT: '#070B14',
          elevated: '#0C1220',
          card: '#101828',
          subtle: '#162033',
        },
        brand: {
          50: '#EFF6FF',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(2, 6, 23, 0.75), 0 1px 0 0 rgba(148, 163, 184, 0.06) inset',
        elevated: '0 20px 45px -15px rgba(2, 6, 23, 0.85), 0 0 0 1px rgba(148, 163, 184, 0.08)',
      },
    },
  },
  plugins: [],
};
