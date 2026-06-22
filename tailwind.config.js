/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          bg: "#0A0B0D",
          panel: "#11131A",
          panel2: "#15171F",
          border: "#1F2230",
        },
        gem: {
          DEFAULT: "#22C55E",
          dim: "rgba(34,197,94,0.12)",
        },
        strong: {
          DEFAULT: "#3B82F6",
          dim: "rgba(59,130,246,0.12)",
        },
        watch: {
          DEFAULT: "#EAB308",
          dim: "rgba(234,179,8,0.12)",
        },
        avoid: {
          DEFAULT: "#EF4444",
          dim: "rgba(239,68,68,0.12)",
        },
        accent: {
          indigo: "#6366F1",
          purple: "#A855F7",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "gradient-indigo": "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
        "gradient-purple": "linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%)",
        "gradient-gem": "linear-gradient(135deg, #16A34A 0%, #22C55E 100%)",
        "gradient-strong": "linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)",
        "gradient-watch": "linear-gradient(135deg, #CA8A04 0%, #EAB308 100%)",
        "gradient-dark": "linear-gradient(180deg, #11131A 0%, #0A0B0D 100%)",
      },
      animation: {
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
        "fade-in": "fade-in 0.3s ease-out",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 0 0 rgba(34,197,94,0.6)" },
          "50%": { opacity: "0.7", boxShadow: "0 0 0 6px rgba(34,197,94,0)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      boxShadow: {
        glow: "0 0 24px rgba(99,102,241,0.25)",
        card: "0 4px 24px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};
