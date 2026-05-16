import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#07090a',
        surface:  '#0d1210',
        surface2: '#111a15',
        accent:   '#c8f047',
        text:     '#eae6da',
        muted:    '#6b7868',
        border:   '#1c2620',
        danger:   '#f04747',
        warning:  '#f0a047',
        success:  '#47f07a',
      },
      fontFamily: {
        syne: ['var(--font-syne)', 'sans-serif'],
        sans: ['var(--font-dm-sans)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
