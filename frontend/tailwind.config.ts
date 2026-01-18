import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          DEFAULT: '#0d0d14',
          100: '#1a1a2e',
          200: '#16213e',
          300: '#0f0f1a',
        },
        accent: {
          DEFAULT: '#9333ea',
          light: '#a855f7',
          dark: '#7c3aed',
        },
        rpg: {
          gold: '#ffd700',
          health: '#ef4444',
          mana: '#3b82f6',
          xp: '#22c55e',
          legendary: '#f59e0b',
        }
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        space: ['Space Grotesk', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(147, 51, 234, 0.2)' },
          '100%': { boxShadow: '0 0 30px rgba(147, 51, 234, 0.4)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
