/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#08080f',
        surface: '#0f0e1a',
        card: '#141328',
        card2: '#1a1835',
        accent: '#7c5cfc',
        accent2: '#a78bfa',
        accent3: '#c4b5fd',
        danger: '#f43f5e',
        success: '#10b981',
        warn: '#f59e0b',
        text: '#f1f0ff',
        sub: '#8b89aa',
        dim: '#3d3b5c',
        border: 'rgba(124,92,252,0.18)',
      },
      fontFamily: {
        syne: ['Inter_700Bold'],
        syneExtra: ['Inter_800ExtraBold'],
        syneMedium: ['Inter_500Medium'],
        dm: ['DMSans_400Regular'],
        dmMedium: ['DMSans_500Medium'],
      },
    },
  },
  plugins: [],
};
