// Curated theme set. "midnight" and "daylight" are Connectly's own themes
// (defined in tailwind.config.js); the rest are refined daisyUI presets.
export const DEFAULT_THEME = "midnight";

export const THEMES = [
  { name: "midnight", label: "Midnight", colors: ["#0A0A0D", "#2DD4A7", "#8B9CFF", "#EDEDF0"] },
  { name: "daylight", label: "Daylight", colors: ["#FFFFFF", "#0D9373", "#5163F0", "#141417"] },
  { name: "night", label: "Night", colors: ["#0f172a", "#38bdf8", "#818cf8", "#e2e8f0"] },
  { name: "dim", label: "Dim", colors: ["#2a303c", "#9fe88d", "#ff7d5c", "#b2ccd6"] },
  { name: "nord", label: "Nord", colors: ["#eceff4", "#5e81ac", "#81a1c1", "#3b4252"] },
  { name: "coffee", label: "Coffee", colors: ["#20161f", "#db924b", "#263e3f", "#c59f60"] },
  { name: "winter", label: "Winter", colors: ["#ffffff", "#047aff", "#463aa2", "#394e6a"] },
  { name: "business", label: "Business", colors: ["#202020", "#1c4e80", "#7c909a", "#ea6947"] },
  { name: "lofi", label: "Lo-fi", colors: ["#ffffff", "#0d0d0d", "#1a1919", "#808080"] },
  { name: "forest", label: "Forest", colors: ["#171212", "#1eb854", "#1db88e", "#d7dde4"] },
];

export const LANGUAGES = [
  "English",
  "Spanish",
  "French",
  "German",
  "Mandarin",
  "Japanese",
  "Korean",
  "Hindi",
  "Russian",
  "Portuguese",
  "Arabic",
  "Italian",
  "Turkish",
  "Dutch",
];

export const LANGUAGE_TO_FLAG = {
  english: "gb",
  spanish: "es",
  french: "fr",
  german: "de",
  mandarin: "cn",
  japanese: "jp",
  korean: "kr",
  hindi: "in",
  russian: "ru",
  portuguese: "pt",
  arabic: "sa",
  italian: "it",
  turkish: "tr",
  dutch: "nl",
};