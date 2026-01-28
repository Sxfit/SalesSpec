/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#FF6B35',
        primaryLight: '#FF8C5A',
        primaryDark: '#E55A2B',
        success: '#1CC860',
        successLight: '#4CAF50',
        warning: '#FE7E04',
        error: '#FC5A5A',
        info: '#2196F3',
        text: '#192A3E',
        textSecondary: '#666666',
        textLight: '#999999',
        textDisabled: '#D9D9D9',
        background: '#F7F8FA',
        backgroundSecondary: '#FFFFFF',
        backgroundLight: '#F5F5F5',
        backgroundBrand: '#DFF0FF',
        border: '#E5E5E5',
        borderLight: '#F1F1F1',
        divider: '#E0E0E0',
        // gray: '#6A6A6A', // Comment out to avoid conflict with Tailwind's default gray palette
        grayLight: '#979797',
        grayDark: '#333333',
      },
      flex: {
        'l': '1',
      },
    },
  },
  plugins: [],
};
