import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:           '#07090a',
        surface:      '#0d1210',
        surface2:     '#131a12',
        accent:       '#c8f047',
        'accent-dim': 'rgba(200,240,71,0.12)',
        text:         '#eae6da',
        muted:        '#6b7868',
        dim:          '#3a4238',
        border:       'rgba(255,255,255,0.07)',
      },
      fontFamily: {
        syne: ['var(--font-syne)', 'sans-serif'],
        sans: ['var(--font-dm-sans)', 'sans-serif'],
      },
      keyframes: {
        ticker: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatUp: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        floatDown: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(12px)' },
        },
        floatMid: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        pulseRing: {
          '0%':   { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(1.8)', opacity: '0' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        revealUp: {
          from: { opacity: '0', transform: 'translateY(32px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%':      { opacity: '0.4', transform: 'scale(1.6)' },
        },
      },
      animation: {
        ticker:     'ticker 30s linear infinite',
        floatUp:    'floatUp 4.5s ease-in-out infinite',
        floatDown:  'floatDown 5.2s ease-in-out infinite',
        floatMid:   'floatMid 3.8s ease-in-out infinite',
        pulseRing:  'pulseRing 2s ease-out infinite',
        revealUp:   'revealUp 0.7s ease forwards',
        pulseDot:   'pulseDot 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
