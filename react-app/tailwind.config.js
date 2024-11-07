/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        'poppins-regular': ['poppins-regular', 'sans-serif'],
        'poppins-semi': ['poppins-semi', 'sans-serif'],
        'poppins-medium': ['poppins-medium', 'sans-serif'],
      },

      keyframes: {
        drop: {
          '0%': { transform: 'translateY(-200%)' },
          '100%': { transform: 'translateY(0))' },
        },
        fadeRepeat: {
          '0%': { opacity: '1' },
          '50%': { opacity: '.5' },
          '100%': { opacity: '1' },
        },

      },

      animation: {
        drop: 'drop 500ms ease-in',
        fadeRepeat: 'fadeRepeat 2000ms ease-out infinite',
      }
    },
  },
  plugins: [],
}