import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1440px"
      }
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))"
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))"
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      boxShadow: {
        premium: "0 24px 80px -36px rgba(15, 118, 110, 0.45)",
        card: "0 18px 54px -36px rgba(2, 44, 34, 0.32)",
        glow: "0 0 0 1px rgba(20, 184, 166, 0.12), 0 24px 90px -40px rgba(59, 130, 246, 0.45)"
      },
      backgroundImage: {
        "mesh-light": "linear-gradient(135deg, rgba(16, 185, 129, 0.13) 0%, rgba(255,255,255,0) 34%), linear-gradient(180deg, #ffffff 0%, #f8fffd 48%, #f5f8ff 100%)",
        "mesh-dark": "linear-gradient(135deg, rgba(20, 184, 166, 0.18) 0%, rgba(9, 24, 38, 0) 36%), linear-gradient(180deg, #061412 0%, #071d1d 58%, #091826 100%)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"]
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" }
        },
        scan: {
          "0%": { transform: "translateY(-70%)", opacity: "0" },
          "18%": { opacity: "1" },
          "100%": { transform: "translateY(260%)", opacity: "0" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        scan: "scan 2.4s ease-in-out infinite"
      }
    }
  },
  plugins: [animate]
};

export default config;
