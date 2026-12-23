// tailwind.config.js
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // So Fresh Delights Brand Palette
        brand: {
          burgundy:    '#801A35', // Berry Burgundy – primary accent / main button
          burgundyDk:  '#5e1227', // darker hover state
          espresso:    '#1a0a0b', // Dark Espresso – main typography
          rose:        '#D8708C', // Soft Rose – secondary accent / sub-text highlights
          roseLt:      '#f2c4d0', // lighter rose tint
          cream:       '#FAF3EC', // Warm Cream – overall website background
          creamDk:     '#f0e6d8', // slightly deeper cream for borders/dividers
          frosting:    '#FFFFFF', // Fresh Frosting White – cards / pure highlight
          frostingOff: '#FFF8F5', // off-white card bg
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans:  ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card:    '0 2px 12px 0 rgba(128,26,53,0.08)',
        cardHov: '0 6px 24px 0 rgba(128,26,53,0.14)',
        btn:     '0 2px 8px 0 rgba(128,26,53,0.25)',
      },
    },
  },
  plugins: [],
}
