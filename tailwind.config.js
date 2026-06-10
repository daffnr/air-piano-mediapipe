/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#0f172a',
          secondary: '#1e293b',
          tertiary: '#334155',
        },
        accent: {
          green: '#22c55e',
          'green-dim': '#16a34a',
          'green-glow': 'rgba(34,197,94,0.25)',
          blue: '#3b82f6',
          purple: '#a855f7',
        },
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'chord-in': 'chordIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'spin-slow': 'spin 3s linear infinite',
        'ripple': 'ripple 1.5s ease-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(34,197,94,0.3), 0 0 40px rgba(34,197,94,0.1)' },
          '50%': { boxShadow: '0 0 40px rgba(34,197,94,0.6), 0 0 80px rgba(34,197,94,0.2)' },
        },
        chordIn: {
          '0%': { transform: 'scale(0.5)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        ripple: {
          '0%': { transform: 'scale(1)', opacity: '0.8' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
      },
      boxShadow: {
        'camera': '0 0 0 2px rgba(34,197,94,0.4), 0 0 40px rgba(34,197,94,0.15)',
        'camera-active': '0 0 0 3px rgba(34,197,94,0.7), 0 0 60px rgba(34,197,94,0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'chord': '0 0 30px rgba(34,197,94,0.4)',
      },
    },
  },
  plugins: [],
}
