/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#172033',
        mist: '#eef4f8',
        coral: '#ef786c',
        mint: '#45b99a',
        skyglass: '#d8edf6',
      },
      boxShadow: {
        soft: '0 16px 40px rgba(23, 32, 51, 0.10)',
      },
    },
  },
  plugins: [],
};
