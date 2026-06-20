import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0a0b10",
        panel: "#13151d",
        border: "#23262f",
        accent: "#7c3aed",
        accent2: "#4338ca",
      },
    },
  },
  plugins: [],
};

export default config;
