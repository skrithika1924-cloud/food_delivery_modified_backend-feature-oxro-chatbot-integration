/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '420px',
      },
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          orange: '#1E3A8A',
          darkOrange: '#0A2540',
          amber: '#1D4ED8',
          accentBlue: '#1E40AF',
          blue: '#0A2540',
          skyBlue: '#1D4ED8',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Manrope', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        'glow': '0 10px 25px -5px rgba(10, 37, 64, 0.4), 0 8px 10px -6px rgba(30, 58, 138, 0.3)',
        'glow-lg': '0 20px 35px -5px rgba(10, 37, 64, 0.5), 0 10px 10px -5px rgba(30, 58, 138, 0.3)',
        'card': '0 12px 32px -4px rgba(16, 24, 40, 0.08), 0 4px 6px -2px rgba(16, 24, 40, 0.03)',
        'card-hover': '0 20px 40px -8px rgba(10, 37, 64, 0.25), 0 8px 16px -4px rgba(16, 24, 40, 0.08)',
        'float': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-15px) rotate(3deg)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.92, transform: 'scale(1.03)' },
        }
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'pulse-subtle': 'pulse-subtle 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
