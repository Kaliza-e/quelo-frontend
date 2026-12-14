/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        quelo: {
          deep: '#082D2B',
          teal: '#14B8A6',
          'teal-dark': '#0D9488',
          mint: '#E8F7F4',
          bg: '#F8FAF9',
          slate: '#64748B',
          white: '#FFFFFF',
        },
        primary: {
          DEFAULT: '#14B8A6',
          light: '#E8F7F4',
          dark: '#082D2B',
        },
        background: '#F8FAF9',
        surface: '#FFFFFF',
        muted: '#F1F5F4',
        border: '#E2E8E7',
        text: {
          DEFAULT: '#082D2B',
          muted: '#64748B',
        },
      },
      borderRadius: {
        'card': '18px',
        'button': '12px',
        'pill': '999px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(8, 45, 43, 0.04), 0 4px 16px rgba(8, 45, 43, 0.04)',
        'card-hover': '0 8px 24px rgba(8, 45, 43, 0.08)',
        'soft': '0 2px 10px rgba(8, 45, 43, 0.05)',
      },
    },
  },
  plugins: [],
};
