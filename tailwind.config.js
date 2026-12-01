/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0b0c0e',
        page: '#111217',
        panel: '#181b1f',
        line: '#2a2e36',
        field: '#111217',
        fieldline: '#383c45',
        fg: '#ccccdc',
        dim: '#8e93a3',
        accent: '#ff780a',
        link: '#6e9fff',
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
