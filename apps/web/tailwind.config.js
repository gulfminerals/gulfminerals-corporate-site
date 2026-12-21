/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        abyss: '#0B1C24',
        deep: '#12303A',
        teal: '#1A6B6B',
        aqua: '#2A9D8F',
        sand: '#E8D5B7',
        pearl: '#F7F3EB',
        slate: '#5C6B73',
        copper: '#B87333',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'ocean-gradient': 'linear-gradient(135deg, #0B1C24 0%, #12303A 50%, #1A6B6B 100%)',
        'aqua-gradient': 'linear-gradient(135deg, #2A9D8F 0%, #1A6B6B 100%)',
      },
    },
  },
  plugins: [],
}
