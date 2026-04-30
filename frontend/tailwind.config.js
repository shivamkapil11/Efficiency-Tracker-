/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#121212',
        base: '#1e1e1e',
        elevated: '#2c343c',
        subtle: '#6a6d72',
        secondary: '#acaaac',
        accent: '#D06E5C',
        accentSecondary: '#8b8c9c',
      },
      fontFamily: {
        switzer: ['Switzer', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        inter: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        hero: '0 40px 120px -20px rgba(0, 0, 0, 0.9)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
