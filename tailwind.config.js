/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        bg2: "var(--bg-2)",
        red: { DEFAULT: "var(--red)", hot: "var(--red-hot)", crimson: "var(--crimson)" },
        magenta: "var(--magenta-glow)",
        text: "var(--text)",
        muted: "var(--muted)",
      },
      fontFamily: {
        sans: ["Inter", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        display: ["Anton", "Impact", "Arial Black", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(255,31,61,0.35)",
        glass: "inset 0 1px 0 rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.45)",
      },
      backgroundImage: {
        "red-radial": "radial-gradient(circle at center, rgba(255,31,61,0.35), rgba(255,46,136,0.12) 40%, transparent 70%)",
      },
    },
  },
  plugins: [],
};