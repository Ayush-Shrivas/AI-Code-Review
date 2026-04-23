import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        ember: "#BB3E03",
        clay: "#E9D8A6",
        mist: "#E0FBFC",
        pine: "#1D3557",
        noir: "#08111F",
        sand: "#F8F2E7",
        copper: "#C97A2B"
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        body: ["Segoe UI", "Helvetica Neue", "sans-serif"]
      },
      boxShadow: {
        panel: "0 24px 80px rgba(15, 23, 42, 0.16)",
        float: "0 18px 60px rgba(8, 17, 31, 0.22)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(187, 62, 3, 0.18), transparent 28%), radial-gradient(circle at 80% 20%, rgba(29, 53, 87, 0.22), transparent 22%), linear-gradient(135deg, rgba(255,255,255,0.92), rgba(224,251,252,0.88))",
        "aurora-metal":
          "radial-gradient(circle at 20% 10%, rgba(255, 213, 153, 0.3), transparent 24%), radial-gradient(circle at 85% 10%, rgba(14, 165, 233, 0.2), transparent 18%), linear-gradient(135deg, rgba(8, 17, 31, 0.98), rgba(29, 53, 87, 0.94))"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" }
        },
        reveal: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        reveal: "reveal 700ms ease-out both"
      }
    }
  },
  plugins: []
};

export default config;
