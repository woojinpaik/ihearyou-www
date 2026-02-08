/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7ff',
          100: '#dfeeff',
          200: '#b8ddff',
          300: '#79c2ff',
          400: '#32a3ff',
          500: '#0784f3',
          600: '#0068d1',
          700: '#0053a9',
          800: '#04478b',
          900: '#093d73',
          950: '#06274d',
        },
      },
    },
  },
  plugins: [],
};
