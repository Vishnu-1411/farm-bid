/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#123D2A',
          50: '#F2F7F4',
          100: '#E1EDE6',
          200: '#C2DBD0',
          300: '#9BC3B3',
          400: '#6FA491',
          500: '#4D8570',
          600: '#356653',
          700: '#234C3D',
          800: '#1A3F30',
          900: '#123D2A',
          950: '#0A2519',
        },
        fresh: {
          DEFAULT: '#4F8A48',
          light: '#6BA863',
          dark: '#386632',
          muted: '#EBF4EA',
        },
        cream: {
          DEFAULT: '#F5F1E8',
          light: '#FBF9F5',
          dark: '#E7DFC9',
        },
        earth: {
          DEFAULT: '#8B6545',
          light: '#A67D5B',
          dark: '#68482E',
        },
        coral: {
          DEFAULT: '#E2583E',
          hover: '#C9452D',
          light: '#FCEBE8',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"Outfit"', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(18, 61, 42, 0.08), 0 4px 6px -2px rgba(18, 61, 42, 0.04)',
        'card-hover': '0 20px 35px -10px rgba(18, 61, 42, 0.12), 0 8px 12px -4px rgba(18, 61, 42, 0.06)',
        'modal': '0 25px 50px -12px rgba(18, 61, 42, 0.25)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
