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
          '0%': { transform: 'translateY(-5%)' },
          '50%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-5%)' },
        },

      },

      animation: {
        drop: 'drop 500ms ease-in',
        fadeRepeat: 'fadeRepeat 1000ms ease-in-out infinite',
      }
    },
  },
  plugins: [],
}