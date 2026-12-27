/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0A0F1C',
          900: '#0D1424',
          800: '#111A30',
          700: '#1A2540',
        },
        primary: {
          DEFAULT: '#3B82F6',
          soft: '#60A5FA',
        },
        secondary: {
          DEFAULT: '#06B6D4',
        },
        violet: {
          neon: '#8B5CF6',
          soft: '#A78BFA',
        },
        pink: {
          neon: '#F472B6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 8, 30, 0.55)',
        'glow-primary': '0 0 24px rgba(59, 130, 246, 0.45)',
        'glow-cyan': '0 0 24px rgba(6, 182, 212, 0.4)',
        'glow-violet': '0 0 28px rgba(139, 92, 246, 0.4)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.4s ease-in-out infinite',
        shimmer: 'shimmer 2.8s linear infinite',
      },
    },
  },
  plugins: [],
};
