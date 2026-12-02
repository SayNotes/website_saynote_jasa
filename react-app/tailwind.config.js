/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#080b0e',
          surface: '#10151a',
          elevated: '#151b20',
          border: '#232b31',
          borderHover: '#343e45',
          primary: '#7ddcf3',
          primaryHover: '#a3e8f8',
        },
        // Palet dari logo SAYNOTE: huruf es-cyan (gradasi putih -> cyan), outline gelap,
        // dan kilau bintang emas sebagai aksen komplementer (dipakai <= 10%).
        brand: {
          DEFAULT: '#7ddcf3',
          hover: '#a3e8f8',
          light: '#c8f3fc',
          deep: '#38bfe0',
        },
        ink: '#06222c',
        spark: {
          DEFAULT: '#f3cf6a',
          soft: '#f8e2a3',
        },
        // Netral sedikit kebiruan (hue ~205deg) agar selaras dengan cyan logo
        zinc: {
          50: '#f7fafb',
          100: '#eff4f6',
          200: '#dfe6ea',
          300: '#c7d1d7',
          400: '#97a4ac',
          500: '#69767e',
          600: '#4b565e',
          700: '#343e45',
          800: '#232b31',
          900: '#151b20',
          950: '#0a0e12',
        },
      },
      keyframes: {
        'sheet-up': {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'sheet-up': 'sheet-up 220ms cubic-bezier(0.22,1,0.36,1)',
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
