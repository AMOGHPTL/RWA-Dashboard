/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // White cards floating on a soft gray page; pink in the accents below
        bg: {
          primary: '#f1f0f3',   // light gray page so white cards stand out
          secondary: '#ffffff', // elevated surfaces / tooltips
          card: '#ffffff',
          hover: '#fce7f3',     // subtle pink hover wash
          border: '#f0d9e6',    // soft pink hairline / card edge
        },
        // Pink ramp used for brand accents, gradients, links, and active states
        accent: {
          pink: '#ec4899',          // primary pink
          'pink-light': '#f472b6',  // lighter pink (gradient mid)
          'pink-dark': '#db2777',   // deeper magenta-pink (gradient end)
          green: '#16a34a',         // darker green for contrast on white
          red: '#e11d48',           // rose
          yellow: '#d97706',
        },
        // Inverted neutral ramp: the app was authored for a dark theme where
        // low numbers (zinc-100) meant bright text. Inverting keeps that
        // hierarchy correct on a light background — zinc-100 reads dark,
        // zinc-500 stays muted — without touching every component class.
        zinc: {
          50: '#09090b',
          100: '#18181b',
          200: '#27272a',
          300: '#3f3f46',
          400: '#52525b',
          500: '#71717a',
          600: '#a1a1aa',
          700: '#d4d4d8',
          800: '#e4e4e7',
          900: '#f4f4f5',
          950: '#fafafa',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(24,24,27,0.10), 0 1px 2px rgba(24,24,27,0.06)',
        'card-hover': '0 10px 30px -6px rgba(24,24,27,0.18)',
        glow: '0 0 24px rgba(236,72,153,0.25)',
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
