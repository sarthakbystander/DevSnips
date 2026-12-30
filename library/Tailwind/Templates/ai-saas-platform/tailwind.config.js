export default {
  content: {
    relative: true,
    files: [
      "./pages/**/*.html",
      "./components/**/*.html",
      "./preview.html"
    ]
  },
  theme: {
    extend: {
      colors: {
        void: "#050403",
        obsidian: "#080605",
        surface: {
          DEFAULT: "#0F0C0A",
          2: "#16110E",
          3: "#1E1814"
        },
        bone: {
          DEFAULT: "#F5F2EE",
          soft: "#C9BFB6",
          muted: "#958A82",
          dim: "#6B615A"
        },
        ember: {
          50: "#FFF4EC",
          100: "#FFE3CE",
          200: "#FFC39A",
          300: "#FF9B5A",
          400: "#FF7828",
          500: "#EA580C",
          600: "#C8460A",
          700: "#9E350B",
          800: "#75270B",
          900: "#471606"
        },
        emerald: {
          400: "#34D399",
          500: "#10B981"
        },
        rose: {
          400: "#FB7185",
          500: "#E11D48"
        }
      },
      fontFamily: {
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1.125rem",
        "3xl": "1.5rem",
        "4xl": "2rem"
      },
      boxShadow: {
        glass: "inset 0 1px 0 rgba(255,255,255,0.09), 0 12px 36px -12px rgba(0,0,0,0.75)",
        "glass-hover": "inset 0 1px 0 rgba(255,255,255,0.16), 0 20px 48px -16px rgba(0,0,0,0.85)",
        ember: "inset 0 1px 0 rgba(255,236,220,0.45), 0 10px 30px -8px rgba(234,88,12,0.58)",
        "ember-lg": "0 0 0 1px rgba(255,120,40,0.42), 0 24px 64px -20px rgba(234,88,12,0.45)",
        sheet: "inset 0 1px 0 rgba(255,255,255,0.12), 0 32px 96px -20px rgba(0,0,0,0.9)"
      }
    }
  }
};
