/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        campus: {
          navy: '#0A1128',
          royal: '#1D4ED8',
          cyan: '#0EA5E9',
          mint: '#10B981',
          amber: '#F59E0B',
          canvas: '#F8FAFC',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
        float: '0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -4px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
