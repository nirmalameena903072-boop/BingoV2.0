/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: '#0B0D10',
        slate: {
          DEFAULT: '#13171D',
          hover: '#1A2029',
        },
        grid: '#232A35',
        crisp: '#F4F7FA',
        accent: {
          blue: '#00A3FF',
          green: '#00E676',
          red: '#FF3B30',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        sharp: '4px',
      },
      transitionTimingFunction: {
        mech: 'cubic-bezier(0.2, 0, 0, 1)',
      },
      transitionDuration: {
        snap: '90ms',
      },
      letterSpacing: {
        tactical: '0.14em',
      },
    },
  },
  plugins: [],
};