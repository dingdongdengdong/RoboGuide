/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-900': '#0a0a0f',
        'dark-800': '#12121a',
        'dark-700': '#1a1a2e',
        'dark-600': '#252540',
        'accent-cyan': '#00f0ff',
        'accent-purple': '#b829f7',
        'accent-emerald': '#00ff88',
        'accent-orange': '#ff9f43',
        'accent-red': '#ff4757',
        'accent-blue': '#3742fa',
        'accent-gold': '#ffd700',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
