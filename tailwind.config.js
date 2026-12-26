/** @type {import('tailwindcss').Config} */
export default {
  content: ["./client/index.html", "./client/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      colors: {
        stadium: {
          950: "#060a14",
          900: "#0b1120",
          850: "#10182b",
          800: "#151f36",
          700: "#22304f"
        }
      },
      animation: {
        "ball-in": "ballIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "pulse-dot": "pulseDot 1.6s ease-in-out infinite"
      },
      keyframes: {
        ballIn: {
          "0%": { opacity: "0", transform: "translateY(-8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" }
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(0.85)" }
        }
      }
    }
  },
  plugins: []
};
