/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg-2)",
        red: {
          DEFAULT: "rgba(var(--red-rgb), <alpha-value>)",
          hot: "rgba(var(--red-hot-rgb), <alpha-value>)",
          crimson: "var(--crimson)",
        },
        magenta: "var(--magenta-glow)",
        text: "var(--text)",
        muted: "var(--muted)",
      },
      fontFamily: {
        sans: ["Inter", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["Anton", "Impact", "Arial Black", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(var(--red-rgb),0.35)",
        glass: "inset 0 1px 0 rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.45)",
      },
      backgroundImage: {
        "red-radial": "radial-gradient(circle at center, rgba(var(--red-rgb),0.35), rgba(255,46,136,0.12) 40%, transparent 70%)",
      },
    },
  },
  plugins: [],
};