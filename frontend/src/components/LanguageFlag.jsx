import { LANGUAGE_TO_FLAG } from "../constants/index";

/**
 * Small rounded flag for a language. Decorative: always rendered next to the
 * language name, so it carries an empty alt to avoid double announcements.
 */
const LanguageFlag = ({ language, className = "" }) => {
  if (!language) return null;

  const countryCode = LANGUAGE_TO_FLAG[language.toLowerCase()];
  if (!countryCode) return null;

  return (
    <img
      src={`https://flagcdn.com/w40/${countryCode}.png`}
      alt=""
      aria-hidden="true"
      width={16}
      height={12}
      loading="lazy"
      decoding="async"
      className={`inline-block h-3 w-4 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10 ${className}`}
    />
  );
};

export default LanguageFlag;
