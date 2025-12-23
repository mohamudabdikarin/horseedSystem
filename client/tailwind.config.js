/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
          // New Professional Palette
          // https://coolors.co/e7ecef-274c77-6096ba-a3cef1-8b8c89
          
          primary: {
            DEFAULT: '#274c77', // Dark Blue
            50: '#f0f4f8',
            100: '#dbe4ed',
            200: '#bcccdb',
            300: '#9db3c8',
            400: '#7e9bb6',
            500: '#6082a3',
            600: '#274c77', // Main
            700: '#1f3d60',
            800: '#182e48',
            900: '#101f31',
          },
          
          secondary: {
            DEFAULT: '#6096ba', // Blue
            50: '#f2f7fa',
            100: '#e0ebf3',
            200: '#c2d8e7',
            300: '#a3c5db',
            400: '#85b2cf',
            500: '#669fc3',
            600: '#6096ba', // Main
            700: '#4d7895',
            800: '#3a5a70',
            900: '#263c4a',
          },
          
          accent: {
            DEFAULT: '#a3cef1', // Light Blue
            50: '#f6fbfe',
            100: '#e8f4fc',
            200: '#d1e9f9',
            300: '#b9ddf6',
            400: '#a3cef1', // Main
            500: '#8bc0ec',
            600: '#73b2e7',
            700: '#5ba4e2',
            800: '#4396dd',
            900: '#2b88d8',
          },
          
          neutral: {
            DEFAULT: '#8b8c89', // Gray
            50: '#f9f9f9',
            100: '#f2f2f2',
            200: '#e6e6e6',
            300: '#d9d9d9',
            400: '#bfbfbf',
            500: '#a6a6a6',
            600: '#8b8c89', // Main
            700: '#6f706d',
            800: '#535452',
            900: '#373836',
          },
          
          background: {
            DEFAULT: '#e7ecef', // Light Gray / Off-White
            paper: '#ffffff',
          },
          
          // Semantic colors
          success: '#2e7d32', // Green
          warning: '#ed6c02', // Orange
          error: '#d32f2f', // Red
          info: '#0288d1', // Light Blue

          // Legacy Aliases (for backward compatibility)
          text: {
            DEFAULT: '#1f2937', // neutral-800
            secondary: '#6b7280', // neutral-500
          },
          'background-light': '#f9fafb', // neutral-50
          'accent-border': '#e5e7eb', // neutral-200
          'accent-danger': '#d32f2f', // error
        },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'sans-serif'],
        arabic: ['Cairo', 'Tajawal', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'sm': '0.375rem',
        'DEFAULT': '0.5rem',
        'md': '0.625rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        'card': '1rem',
        'button': '0.75rem',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 16px rgba(0, 0, 0, 0.06)',
        'hover': '0 8px 24px rgba(0, 0, 0, 0.1)',
        'focus': '0 0 0 3px rgba(45, 149, 150, 0.2)',
        'primary': '0 0 0 3px rgba(26, 58, 82, 0.15)',
        'secondary': '0 0 0 3px rgba(196, 30, 92, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-down': 'slideDown 0.4s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}