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
        "canvas": "#06070D",
        "ink": "#E6E8EC",
        "surface": "#0C0E17",
        "panel": "#11131F",
        "panel2": "#161827",
        "muted": "#8A90A2",
        "line": "rgba(230,232,236,0.10)",
        "cyan": "#6EE7FF",
        "cyanink": "#0C4A5E",
        "amber": "#FBBF24",
        "red": "#F43F5E",
        "ok": "#34D399"
      },
      "letterSpacing": {
        "tightest": "-0.045em"
      },
      "maxWidth": {
        "sheet": "1240px"
      }
    }
  }
};
