export default {
  "darkMode": "class",
  "content": {
    "relative": true,
    "files": [
      "./pages/**/*.html",
      "./components/**/*.html"
    ]
  },
  "theme": {
    "extend": {
      "fontFamily": {
        "sans": [
          "Space Grotesk",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "display": [
          "Space Grotesk",
          "Inter",
          "ui-sans-serif",
          "sans-serif"
        ],
        "mono": [
          "DM Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace"
        ]
      },
      "colors": {
        "canvas": "#F5F6F8",
        "ink": "#0B0D10",
        "surface": "#FFFFFF",
        "panel": "#EDEFF3",
        "panel2": "#E2E5EB",
        "muted": "#5C6470",
        "line": "#0B0D10",
        "amber": "#E8A33C",
        "amberink": "#8C5A12",
        "ok": "#16A34A",
        "alert": "#DC2626"
      },
      "letterSpacing": {
        "tightest": "-0.04em"
      },
      "maxWidth": {
        "sheet": "1280px"
      }
    }
  }
};
