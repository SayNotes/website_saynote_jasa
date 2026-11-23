/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#09090b',
          surface: '#121215',
          elevated: '#18181b',
          border: '#27272a',
          borderHover: '#3f3f46',
          primary: '#3b82f6',
          primaryHover: '#2563eb',
        }
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'sans-serif'],
        'poppins-regular': ['var(--font-poppins)', 'sans-serif'],
        'poppins-medium': ['var(--font-poppins)', 'sans-serif'],
        'poppins-semi': ['var(--font-poppins)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
