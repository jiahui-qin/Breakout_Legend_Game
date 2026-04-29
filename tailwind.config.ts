import type { Config } from 'tailwindcss'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      colors: {
        space: '#030014',
        paddle: '#7C3AED',
        ball: '#E0E7FF',
        'brick-normal': '#1E3A5F',
        'brick-indestructible': '#374151',
        'brick-splitter': '#D97706',
        accent: '#6366F1',
        danger: '#EF4444',
        victory: '#F59E0B',
      },
    },
  },
  plugins: [],
} satisfies Config
