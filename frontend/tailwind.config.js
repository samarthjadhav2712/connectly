import daisyui from "daisyui";

/**
 * Connectly design tokens.
 * Colors live in daisyUI themes (so every component adapts to the active theme);
 * typography, radii, shadows and motion live here.
 */

const shared = {
  "--rounded-box": "0.875rem",
  "--rounded-btn": "0.625rem",
  "--rounded-badge": "0.5rem",
  "--animation-btn": "0.18s",
  "--animation-input": "0.18s",
  "--btn-focus-scale": "0.98",
  "--border-btn": "1px",
  "--tab-radius": "0.5rem",
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Geist", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        display: ["Instrument Serif", "ui-serif", "Georgia", "serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.01em" }],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      boxShadow: {
        hairline: "0 0 0 1px oklch(var(--bc) / 0.08)",
        soft: "0 1px 2px oklch(0 0 0 / 0.06), 0 1px 1px oklch(0 0 0 / 0.04)",
        lift: "0 1px 2px oklch(0 0 0 / 0.08), 0 8px 24px -8px oklch(0 0 0 / 0.25)",
        float: "0 2px 4px oklch(0 0 0 / 0.08), 0 24px 48px -12px oklch(0 0 0 / 0.45)",
        glow: "0 0 0 1px oklch(var(--p) / 0.35), 0 8px 32px -8px oklch(var(--p) / 0.45)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.8)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        shimmer: "shimmer 2.2s linear infinite",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.16, 1, 0.3, 1) infinite",
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    logs: false,
    darkTheme: "midnight",
    themes: [
      {
        midnight: {
          ...shared,
          "color-scheme": "dark",
          primary: "#2DD4A7",
          "primary-content": "#04140F",
          secondary: "#8B9CFF",
          "secondary-content": "#0B0E24",
          accent: "#F5B460",
          "accent-content": "#1F1404",
          neutral: "#1B1B22",
          "neutral-content": "#E7E7EA",
          "base-100": "#0A0A0D",
          "base-200": "#111116",
          "base-300": "#1A1A21",
          "base-content": "#EDEDF0",
          info: "#7AB8FF",
          success: "#34D399",
          warning: "#F5B460",
          error: "#FF6B6B",
        },
      },
      {
        daylight: {
          ...shared,
          "color-scheme": "light",
          primary: "#0D9373",
          "primary-content": "#FFFFFF",
          secondary: "#5163F0",
          "secondary-content": "#FFFFFF",
          accent: "#D9822B",
          "accent-content": "#FFFFFF",
          neutral: "#18181B",
          "neutral-content": "#FAFAFA",
          "base-100": "#FFFFFF",
          "base-200": "#F6F6F7",
          "base-300": "#E9E9EC",
          "base-content": "#141417",
          info: "#2F7FE0",
          success: "#12A173",
          warning: "#C9781F",
          error: "#DC3D3D",
        },
      },
      "night",
      "dim",
      "nord",
      "coffee",
      "winter",
      "business",
      "lofi",
      "forest",
    ],
  },
};
