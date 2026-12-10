import LanguageFlag from "../LanguageFlag";
import { capitalize } from "../../lib/format";

/**
 * Language label with flag. `variant="native"` is emphasised;
 * `variant="learning"` is the quieter outline style.
 */
const LanguageChip = ({ language, variant = "native", showLabel = true }) => {
  if (!language) return null;
  const isNative = variant === "native";
  return (
    <span className={`chip ${isNative ? "chip-primary" : ""}`} title={`${isNative ? "Native" : "Learning"}: ${capitalize(language)}`}>
      <LanguageFlag language={language} />
      {showLabel && <span className="text-base-content/45">{isNative ? "Speaks" : "Learning"}</span>}
      <span className={isNative ? "text-primary" : "text-base-content/85"}>{capitalize(language)}</span>
    </span>
  );
};

export default LanguageChip;
