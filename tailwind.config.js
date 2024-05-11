/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./public/*.{html,js}"
],
  theme: {
    extend: {
      fontFamily: {
        poppinsregular: ['Poppins_Regular', 'sans-serif'],
        poppinssemibold: ['Poppins_Semibold', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
