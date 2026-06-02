/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Lexend Deca', 'sans-serif'],
        ethiopic: ['Noto Serif Ethiopic', 'serif'],
      },
      colors: {
        lv: {
          navy: '#1B3A6B',
          teal: '#0D7377',
          gold: '#C8980C',
          goldLight: '#EEC048',
          emerald: '#059669',
          emeraldDark: '#022C22',
          darkBg: '#060A09',
          cardBg: '#0C1311',
        },
      },
    },
  },
};
