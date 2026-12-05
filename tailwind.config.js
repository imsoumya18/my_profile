/** @type {import('tailwindcss').Config} */
// Only a handful of layout utilities are used (e.g. the Instagram embed
// skeleton); the site's look comes from components/zsh/theme.js.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
