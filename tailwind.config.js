/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7f1',
          100: '#b3e8d5',
          200: '#80d9b9',
          300: '#4dca9d',
          400: '#1abb81',
          500: '#10a372',
          600: '#0d8861',
          700: '#0a6d50',
          800: '#07523f',
          900: '#04372e',
        },
        secondary: {
          50: '#e6f0ff',
          100: '#b3d1ff',
          200: '#80b3ff',
          300: '#4d94ff',
          400: '#1a75ff',
          500: '#0d5fd9',
          600: '#0a4db3',
          700: '#083c8c',
          800: '#062a66',
          900: '#041940',
        },
        dark: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#243b53',
          900: '#102a43',
        }
      },
    },
  },
  plugins: [],
}