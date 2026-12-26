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
          950: "#0B0F14",
          900: "#0F141A", // Primary dark canvas
          850: "#141A22",
          800: "#18202A", // Surface / cards
          700: "#243040"  // Hairline borders / elevated
        },
        turf: {
          DEFAULT: "#00A260", // Primary brand / accent (stadium turf green)
          400: "#14C27A",
          600: "#00854E"
        },
        broadcast: {
          DEFAULT: "#0057FF", // Secondary / highlight (tabs, filters, CTAs)
          400: "#3378FF",
          600: "#0046CC"
        },
        wicket: {
          DEFAULT: "#FF3B30", // Strictly wickets, LIVE pills, warnings
          400: "#FF6259",
          600: "#D92B21"
        },
        limebound: "#B6FF2E", // Sixes & bonus badges
        goldbound: "#EDD500"  // Fours & milestones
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
