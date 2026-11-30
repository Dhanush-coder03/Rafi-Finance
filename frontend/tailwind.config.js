/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#0f172a',
          900: '#090d16',
          950: '#040711',
        },
        finance: {
          blue: '#1e40af',
          gold: '#f59e0b',
          emerald: '#10b981',
          rose: '#f43f5e',
          slate: '#1e293b'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
