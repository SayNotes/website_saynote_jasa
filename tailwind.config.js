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
      }
    },
  },
  plugins: [
      require('flowbite/plugin')
  ],
};
