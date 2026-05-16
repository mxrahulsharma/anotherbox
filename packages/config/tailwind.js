/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // AnotherBox brand palette
        bg: '#07090a',
        surface: '#0d1210',
        surface2: '#131a12',
        accent: '#c8f047',
        'accent-muted': 'rgba(200, 240, 71, 0.14)',
        text: '#eae6da',
        muted: '#6b7868',
        dim: '#3a4238',
        border: 'rgba(255, 255, 255, 0.06)',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      fontWeight: {
        display: '800',
        heading: '700',
        body: '400',
        light: '300',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      animation: {
        'float-up': 'floatUp 4s ease-in-out infinite',
        'float-down': 'floatDown 5s ease-in-out infinite',
        'reveal': 'reveal 0.7s ease forwards',
        'count-up': 'countUp 1.5s ease-out forwards',
        'shimmer': 'shimmer 1.5s infinite',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
      },
      keyframes: {
        floatUp: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatDown: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(10px)' },
        },
        reveal: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(1.5)' },
        },
      },
    },
  },
  plugins: [],
}
