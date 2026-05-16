/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg:       '#07090a',
        surface:  '#0a1410',
        surface2: '#0f1f18',
        accent:   '#c8f047',
        green:    '#1db954',
        text:     '#e8f5e9',
        muted:    '#5a7a65',
        border:   '#1a2e22',
        danger:   '#f04747',
        warning:  '#f0a047',
        success:  '#47f07a',
      },
    },
  },
  plugins: [],
};
