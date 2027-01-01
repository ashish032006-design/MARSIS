import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      colors: {
        space: {
          950: "#05070D",
          900: "#0B1220",
          800: "#111A2E",
          700: "#1B2844",
          600: "#283B61",
        },
        mars: {
          red: "#C75B39",
          orange: "#E67E45",
          dust: "#D98A5C",
          rust: "#8F3A22",
          500: "#C75B39",
          400: "#E67E45",
        },
        ice: {
          blue: "#8BDCF5",
          glow: "#38BDF8",
          deep: "#1E3A5F",
        },
        nasa: {
          blue: "#0B3D91",
          cyan: "#8BDCF5",
        },
      },
      backgroundImage: {
        "radial-mars":
          "radial-gradient(ellipse at center, rgba(199,91,57,0.22) 0%, rgba(11,18,32,0) 70%)",
        "radial-ice":
          "radial-gradient(ellipse at center, rgba(139,220,245,0.16) 0%, rgba(5,7,13,0) 70%)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "scanline": "scanline 8s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
