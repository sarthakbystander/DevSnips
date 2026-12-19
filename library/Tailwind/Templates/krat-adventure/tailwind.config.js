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
          "Space Grotesk",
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
        "night": "#070A38",
        "royal": "#3539C8",
        "electric": "#514BFF",
        "ember": "#FF6A1A",
        "sun": "#FFB52E",
        "paper": "#F5F5F0"
      },
      "boxShadow": {
        "soft-blue": "0 30px 90px rgba(26, 33, 150, .34)"
      }
    }
  }
};
