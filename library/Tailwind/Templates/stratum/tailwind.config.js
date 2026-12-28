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
      "fontFamily": {
        "sans": [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ],
        "display": [
          "Archivo",
          "Inter",
          "ui-sans-serif",
          "sans-serif"
        ],
        "mono": [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace"
        ]
      },
      "colors": {
        "ink": "#0A0A0A",
        "paper": "#FBFAF7",
        "cream": "#F4F1EA",
        "lime": "#C6F24E",
        "ember": "#FF4FA3",
        "sky": "#00C2FF",
        "forest": "#007A52",
        "rule": "#0A0A0A"
      },
      "letterSpacing": {
        "tightest": "-0.045em"
      }
    }
  }
};
