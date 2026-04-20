/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          50: '#f6f6f6',
          100: '#e7e7e7',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#888888',
          500: '#6d6d6d',
          600: '#5d5d5d',
          700: '#4f4f4f',
          800: '#454545',
          900: '#3d3d3d',
          950: '#262626', // Deep charcoal base
        },
        gold: {
          50: '#fbf8eb',
          100: '#f5eecc',
          200: '#ecdd9a',
          300: '#e1c660',
          400: '#d7af31',
          500: '#c59520',
          600: '#a97319',
          700: '#875317',
          800: '#71421a',
          900: '#61371a',
          950: '#381c0c',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Fraunces', 'serif'],
      }
    },
  },
  plugins: [],
}
