import { create } from "zustand";
import { DEFAULT_THEME, THEMES } from "../constants";

const STORAGE_KEY = "connectly-theme";
const VALID = new Set(THEMES.map((t) => t.name));

const readInitialTheme = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)?.toLowerCase();
    return stored && VALID.has(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

const applyTheme = (theme) => {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", theme);
  }
};

const initialTheme = readInitialTheme();
applyTheme(initialTheme);

export const useThemeStore = create((set) => ({
  theme: initialTheme,
  setTheme: (theme) => {
    if (!VALID.has(theme)) return;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // storage unavailable (private mode); theme still applies for this session
    }
    applyTheme(theme);
    set({ theme });
  },
}));
