import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      backgroundImage: {
        "chat-shine":
          "linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,250,250,0.9) 50%, rgba(248,250,252,0.92) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
