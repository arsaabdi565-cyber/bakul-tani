/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        // Mengganti default sans ke Plus Jakarta Sans
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        // Menambahkan warna brand custom jika ingin mengganti warna hijau standar nanti
        brand: {
          dark: '#0B2F29',
          primary: '#10B981',
        }
      },
      keyframes: {
        'fade-in-right': {
          'from': {
            opacity: '0',
            transform: 'translateX(1rem)'
          },
          'to': {
            opacity: '1',
            transform: 'translateX(0)'
          }
        }
      },
      animation: {
        'fade-in-right': 'fade-in-right 0.3s ease-out forwards'
      }
    },
  },
  plugins: [],
}