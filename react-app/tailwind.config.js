// Warna yang ikut tema memakai CSS variable (lihat src/index.css):
// :root = mode terang (default), .dark = mode gelap.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: v('page'),
          surface: v('card'),
          elevated: v('raised'),
          border: v('line'),
          borderHover: v('zinc-700'),
          primary: '#7ddcf3',
          primaryHover: '#a3e8f8',
        },
        // Token permukaan & teks yang ikut tema
        page: v('page'),
        card: v('card'),
        sunken: v('sunken'),
        raised: v('raised'),
        line: v('line'),
        'line-strong': v('line-strong'),
        fg: v('fg'),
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
          50: v('zinc-50'),
          100: v('zinc-100'),
          200: v('zinc-200'),
          300: v('zinc-300'),
          400: v('zinc-400'),
          500: v('zinc-500'),
          600: v('zinc-600'),
          700: v('zinc-700'),
          800: v('zinc-800'),
          900: v('zinc-900'),
          950: v('zinc-950'),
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
