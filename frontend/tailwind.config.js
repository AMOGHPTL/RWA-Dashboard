/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0a0d13',
          secondary: '#0f131b',
          card: '#12161f',
          hover: '#1a202c',
          border: '#222936',
        },
        accent: {
          blue: '#5b9dff',
          green: '#3fd17c',
          red: '#ff6b6b',
          yellow: '#e3b341',
          purple: '#bc8cff',
          cyan: '#56d4dd',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 30px -6px rgba(0,0,0,0.5)',
        glow: '0 0 24px rgba(91,157,255,0.12)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
