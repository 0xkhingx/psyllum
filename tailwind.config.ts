import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050608",
        mist: "#d8d7d2"
      },
      boxShadow: {
        glow: "0 0 40px rgba(255,255,255,0.08)"
      }
    }
  },
  plugins: []
};

export default config;
