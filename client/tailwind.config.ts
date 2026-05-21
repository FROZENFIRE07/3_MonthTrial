import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Surface Hierarchy
        background: {
          DEFAULT: '#f9f9f9',
          secondary: '#ffffff',
          section: '#f3f3f3',
        },
        foreground: {
          DEFAULT: '#1a1c1c',
          secondary: '#424654',
          muted: '#737785',
        },
        // Scholar Metric Blue Palette
        accent: {
          primary: '#0056d2',
          secondary: '#b2c5ff',
          dim: '#0040a1',
        },
        primary: {
          DEFAULT: '#0040a1',
          light: '#b2c5ff',
          dim: '#0040a1',
          container: '#0056d2',
        },
        secondary: {
          DEFAULT: '#4a5d8e',
          container: '#b3c5fd',
        },
        tertiary: {
          DEFAULT: '#822800',
          container: '#a93802',
        },
        surface: {
          DEFAULT: '#f9f9f9',
          dim: '#dadada',
          bright: '#f9f9f9',
          container: '#eeeeee',
          'container-high': '#e8e8e8',
          'container-highest': '#e2e2e2',
          'container-low': '#f3f3f3',
          'container-lowest': '#ffffff',
          variant: '#e2e2e2',
        },
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ba1a1a',
        outline: {
          DEFAULT: '#737785',
          variant: '#c3c6d6',
        },
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(26, 28, 28, 0.06)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'card': '0 1px 3px rgba(26, 28, 28, 0.06)',
        'card-hover': '0 8px 24px rgba(0, 86, 210, 0.1)',
        'ambient': '0 32px 64px rgba(26, 28, 28, 0.06)',
        'float': '0 24px 48px rgba(0, 0, 0, 0.12)',
      },
      backdropBlur: {
        'glass': '20px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      letterSpacing: {
        'headline': '-0.02em',
        'label': '0.05em',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-subtle': 'pulseSubtle 2s infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
