/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    "./public/*.{html,js}",
    "./node_modules/flowbite/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        poppinsregular: ['Poppins_Regular', 'sans-serif'],
        poppinssemibold: ['Poppins_Semibold', 'sans-serif'],
      },

      keyframes: {
        drop: {
          '0%' : { transform: 'translateY(-200%)' },
          '100%': { transform: 'translateY(0))' },
        }
      },

      animation: {
        drop: 'drop 500ms ease-in',
      }
    },
  },
  plugins: [
      require('flowbite/plugin')
  ],
};
