import { CheckIcon, PaletteIcon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore";
import { THEMES } from "../constants/index.js";
import Popover from "./ui/Popover";

const ThemeSelector = ({ align = "end" }) => {
  const { theme, setTheme } = useThemeStore();

  return (
    <Popover
      align={align}
      label="Change theme"
      className="w-60"
      trigger={(props, open) => (
        <button {...props} className={`icon-btn ${open ? "bg-base-content/[0.06] text-base-content" : ""}`}>
          <PaletteIcon className="size-[18px]" strokeWidth={1.75} />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <p className="eyebrow px-2.5 pb-1.5 pt-2">Appearance</p>
          <div className="max-h-80 overflow-y-auto">
            {THEMES.map((option) => {
              const active = theme === option.name;
              return (
                <button
                  key={option.name}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setTheme(option.name);
                    close();
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-150
                    ${active ? "bg-base-content/[0.07] text-base-content" : "text-base-content/75 hover:bg-base-content/[0.05] hover:text-base-content"}`}
                >
                  <span
                    className="flex h-5 w-8 shrink-0 overflow-hidden rounded-md ring-1 ring-base-content/15"
                    aria-hidden="true"
                  >
                    {option.colors.map((color, i) => (
                      <span key={i} className="flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <span className="flex-1 font-medium">{option.label}</span>
                  {active && <CheckIcon className="size-4 text-primary" strokeWidth={2} />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </Popover>
  );
};

export default ThemeSelector;
