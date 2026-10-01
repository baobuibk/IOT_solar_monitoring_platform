/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Teal accent — shared by the light auth screens and the dark app shell (close to EnOS's accent).
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        // Dark navy/teal surfaces for the authenticated app (applied via `dark:` variants only).
        ink: {
          50: '#f2faf8',
          100: '#e6f2ef',
          200: '#c8ddd7',
          300: '#9dbab1',
          400: '#6b9186',
          500: '#4d7269',
          600: '#345850',
          700: '#22403a',
          800: '#16302a',
          900: '#0f1f1c',
          950: '#0a1614',
        },
      },
    },
  },
  plugins: [],
}
