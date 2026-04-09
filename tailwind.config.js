/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: [
          '"JetBrains Mono"',
          '"Fira Code"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        studio: {
          bg: '#0a0b0e',
          panel: '#111318',
          surface: '#181b22',
          border: '#252a35',
          accent: '#22d3ee',
          muted: '#8b93a7',
        },
      },
    },
  },
  plugins: [],
};
