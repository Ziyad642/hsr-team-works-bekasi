import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        hsr: {
          red: '#DC2626',
          'red-hover': '#B91C1C',
          dark: '#111827',
          'dark-soft': '#1F2937',
          surface: '#F9FAFB',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
        display: ['var(--font-barlow-condensed)', 'var(--font-plus-jakarta)', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(17,24,39,0.06), 0 1px 2px rgba(17,24,39,0.04)',
        'card-hover': '0 12px 28px -8px rgba(17,24,39,0.12), 0 4px 10px -4px rgba(17,24,39,0.06)',
        'sticky-bar': '0 -4px 20px rgba(17,24,39,0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
