import type { Config } from "tailwindcss";

// Loaded from src/app/globals.css via `@config` (Tailwind v4 compatibility).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#a29376", // Brand main
        "primary-hover": "#88795c",
        "primary-contrast": "#fefefb",
        secondary: "#FEC5E5", // Blush Pink
        accent: "#ea82bc", // Rose Pink
        dark: "#201219", // Berry Noir
        canvas: "#FAF7F8", // Soft Off-white
      },
    },
  },
};

export default config;
