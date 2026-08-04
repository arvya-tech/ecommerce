/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--bg-primary)',
        surface: 'var(--bg-surface)',
        card: 'var(--bg-card)',
        'heritage-cream': '#FDFBF7',
        'heritage-maroon': '#7A2821',
        'heritage-gold': '#D4AF37',
        'heritage-green': '#3a7059ff',
        'heritage-muted': '#F5F5F0',
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        lora: ['Lora', 'serif'],
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
