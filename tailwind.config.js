/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        cinematic: {
          darker: '#0a0a0f',
          dark: '#121218',
          medium: '#1a1a24',
          light: '#25253a',
        },
      },
    },
  },
  plugins: [],
}
