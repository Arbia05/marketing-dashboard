import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] } } },
  plugins: [],
} satisfies Config;
