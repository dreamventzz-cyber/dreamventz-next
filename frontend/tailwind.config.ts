import type { Config } from "tailwindcss";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const daisyui = require("daisyui");

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#001B44",
        accent: "#0B71B9",
        softPink: "#0B71B9",
        deepCharcoal: "#333333",
        champagneGold: "#D4AF37",
        lightIvory: "#F8F6F0",
        lavender: "#B79ED1",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.2s ease-out",
      },
    },
  },
  // Daisy UI config preserved from the legacy app
  // @ts-expect-error daisyui adds non-standard keys
  daisyui: {
    themes: [
      {
        light: {
          primary: "#001B44",
          secondary: "#0B71B9",
          accent: "#0B71B9",
          neutral: "#1f2937",
          "base-100": "#ffffff",
        },
      },
    ],
  },
  safelist: [
    { pattern: /^bg-/, variants: ["hover", "focus", "active"] },
    { pattern: /^text-/, variants: ["hover", "focus", "active"] },
  ],
  plugins: [daisyui],
};
export default config;
