/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50:  '#f0f5f1',
          100: '#dce9de',
          200: '#b8d4bc',
          300: '#8cb897',
          400: '#5e9a6c',
          500: '#3d7d4e',
          600: '#2a623a',
          700: '#1d4d2c',
          800: '#133720',
          900: '#0c2415',
        },
      },
      fontFamily: {
        serif: ['Merriweather', 'Georgia', 'serif'],
        sans: ['Open Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
