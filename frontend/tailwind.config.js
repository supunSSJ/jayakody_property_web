/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 60% - White and Dark Green
        primary: {
          50: '#f0f9f6',
          100: '#ccf2e6',
          200: '#99e5cd',
          300: '#66d8b4',
          400: '#33cb9b',
          500: '#003B28', // Main dark green
          600: '#002e1f',
          700: '#002116',
          800: '#00140d',
          900: '#000704',
        },
        // 30% - Gold
        accent: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#E7BC2F', // Main gold
          600: '#caa026',
          700: '#ad841e',
          800: '#906815',
          900: '#734c0d',
        },
        // 10% - Other colors (for accents, status, etc.)
        brand: {
          cream: '#F5F5DC', // Cream/Beige instead of pure white
          offWhite: '#FAF9F6', // Off-white for backgrounds
          darkGreen: '#003B28',
          gold: '#E7BC2F',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
