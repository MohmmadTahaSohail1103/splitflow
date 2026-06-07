/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0F172A',
        primary: {
          DEFAULT: '#6366F1',
          hover: '#4f46e5',
        },
        accent: {
          DEFAULT: '#22D3EE',
          hover: '#06b6d4',
        },
        success: '#34D399',
        danger: '#FB7185',
        muted: '#9CA3AF',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
