/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080815',
          900: '#0e0e1a',
          800: '#12122a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.75)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'spin-reverse': {
          to: { transform: 'rotate(-360deg)' },
        },
      },
      animation: {
        'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
        'fade-up': 'fade-up 0.25s ease forwards',
        'spin-slow': 'spin-slow 1s linear infinite',
        'spin-reverse': 'spin-reverse 1.5s linear infinite',
      },
      backgroundImage: {
        'glow-blue': 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
        'glow-purple': 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)',
        'glow-teal': 'radial-gradient(circle, rgba(20,184,166,0.08) 0%, transparent 70%)',
      },
    },
  },
  plugins: [],
}

