/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        transparent: "transparent",
        current: "currentColor",
        black: "#000000",
        white: "#ffffff",
        purple: {
          50: "#f9e9e8",
          100: "#f0cdcd",
          200: "#dfa3a6",
          300: "#c97a82",
          400: "#a94d5b",
          500: "#873342",
          600: "#6B1F2A",
          700: "#581720",
          800: "#461018",
          900: "#3B0D16",
        },
        pink: {
          50: "#fff3eb",
          100: "#f8d8c8",
          200: "#efb49b",
          300: "#e09270",
          400: "#d47b55",
          500: "#c96f4a",
          600: "#b95d3f",
          700: "#98482f",
          800: "#783722",
          900: "#5f291b",
        },
        green: {
          50: "#fff3eb",
          100: "#f8d8c8",
          200: "#efb49b",
          300: "#e09270",
          400: "#d47b55",
          500: "#c96f4a",
          600: "#b95d3f",
          700: "#98482f",
          800: "#783722",
          900: "#5f291b",
        },
        indigo: {
          50: "#fff3eb",
          100: "#f8d8c8",
          200: "#efb49b",
          300: "#e09270",
          400: "#d47b55",
          500: "#c96f4a",
          600: "#b95d3f",
          700: "#98482f",
          800: "#783722",
          900: "#5f291b",
        },
        violet: {
          300: "#e09270",
          400: "#d47b55",
        },
        fuchsia: {
          400: "#d47b55",
        },
      },
      animation: {
        shiny: "shiny 2s linear infinite",
      },
      keyframes: {
        shiny: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      scrollBehavior: {
        in: "opacity-100",
        out: "opacity-0",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
};
