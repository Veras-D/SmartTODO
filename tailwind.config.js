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
        // Single-family stacks on purpose: WebKitGTK instantiates every family
        // in a font stack when it builds a font description. Long stacks (with
        // ui-sans-serif + emoji fallbacks) made the first layout of a new view
        // cost ~300ms on this machine. Emoji still fall back via the system.
        sans: ['system-ui'],
        mono: ['monospace'],
      },
      colors: {
        slate: {
          750: '#243247',
          850: '#151f30',
        },
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7',
          600: '#0284c7',
          700: '#0369a1',
          900: '#0c4a6e',
        }
      }
    },
  },
  plugins: [],
}
