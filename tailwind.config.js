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
      boxShadow: {
        // Zero-blur rings on purpose. WebKitGTK is software-rendered here
        // (DMABUF disabled for COSMIC/NVIDIA), and every box-shadow with a
        // blur radius triggers a full-canvas blur: measured 30-100ms per
        // repainted frame versus ~17ms for a crisp ring. On a dark UI the
        // difference is barely visible, but it was the bulk of the lag when
        // clicking Start/Resume. Colored shadow utilities still tint the ring.
        sm: '0 0 0 1px rgba(0, 0, 0, 0.28)',
        DEFAULT: '0 0 0 1px rgba(0, 0, 0, 0.34)',
        md: '0 0 0 1px rgba(0, 0, 0, 0.40)',
        lg: '0 0 0 1px rgba(0, 0, 0, 0.46)',
        xl: '0 0 0 1px rgba(0, 0, 0, 0.52)',
        '2xl': '0 0 0 1px rgba(0, 0, 0, 0.60)',
        inner: 'inset 0 0 0 1px rgba(0, 0, 0, 0.35)',
        none: 'none',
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
