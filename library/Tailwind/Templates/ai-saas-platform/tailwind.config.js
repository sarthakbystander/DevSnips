export default {
  "content": {
    "relative": true,
    "files": [
      "./pages/**/*.html",
      "./components/**/*.html"
    ]
  },
  "theme": {
    "extend": {
      "colors": {
        "paper": "#F9F7F4",
        "paper-dark": "#F3EFEA",
        "ink": "#1C1917",
        "ink-soft": "#44403C",
        "ink-muted": "#78716C",
        "terracotta": {
          "50": "#FDF2EF",
          "100": "#FBE5DE",
          "200": "#F6C8BC",
          "300": "#EEA898",
          "400": "#E07A5F",
          "500": "#C85D42",
          "600": "#A84A34",
          "700": "#8A3D2C",
          "800": "#6E3226",
          "900": "#4E251C"
        },
        "sand": "#E8E2D9",
        "clay": "#D6CCC2"
      },
      "fontFamily": {
        "display": [
          "Fraunces",
          "serif"
        ],
        "sans": [
          "Inter",
          "system-ui",
          "sans-serif"
        ]
      },
      "boxShadow": {
        "card": "0 1px 2px rgba(28,25,23,0.04), 0 4px 12px rgba(28,25,23,0.06)",
        "card-hover": "0 4px 8px rgba(28,25,23,0.08), 0 12px 32px rgba(28,25,23,0.1)",
        "soft": "0 8px 30px rgba(28,25,23,0.08)"
      },
      "borderRadius": {
        "xl": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem"
      }
    }
  }
};
