/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // 'class' strategy: lets the runtime set the color scheme manually (dark-first app).
  // The default 'media' strategy throws "Cannot manually set color scheme" on web.
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Dark-first surface palette
        surface: {
          950: '#07070C',
          900: '#0B0B12',
          800: '#12121C',
          700: '#171723',
          600: '#1F1F2E',
          500: '#2A2A3C',
        },
        ink: {
          DEFAULT: '#F4F4FA',
          muted: '#A6A6BC',
          faint: '#6E6E86',
        },
        // Per-type accents (mirrored in src/constants/codeTypes.ts for runtime use)
        accent: {
          'lost-found': '#3B82F6', // blue
          'ice-medical': '#EF4444', // red
          'time-capsule': '#A855F7', // purple
          memorial: '#9CA3AF', // gray
          'ar-reveal': '#22C55E', // green
          'storage-label': '#F59E0B', // amber
          'tip-support': '#14B8A6', // teal
        },
      },
      fontFamily: {
        display: ['SpaceGrotesk_700Bold'],
        'display-semibold': ['SpaceGrotesk_600SemiBold'],
        'display-medium': ['SpaceGrotesk_500Medium'],
        body: ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
        'body-semibold': ['Inter_600SemiBold'],
        'body-bold': ['Inter_700Bold'],
      },
      borderRadius: {
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [],
};
