import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { popover } from "../../lib/motion";

/**
 * Lightweight accessible popover.
 *  - closes on outside click, Escape, and route-level `close()` calls
 *  - returns focus to the trigger on Escape
 *  - `trigger` is a render prop receiving ARIA props to spread on a <button>
 */
const Popover = ({ trigger, children, align = "end", className = "w-64", label }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const id = useId();

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const triggerProps = {
    ref: triggerRef,
    type: "button",
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": id,
    "aria-label": label,
    onClick: () => setOpen((v) => !v),
  };

  return (
    <div ref={rootRef} className="relative">
      {trigger(triggerProps, open)}
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="menu"
            variants={popover}
            initial="hidden"
            animate="show"
            exit="exit"
            style={{ transformOrigin: align === "end" ? "top right" : "top left" }}
            className={`absolute top-full z-50 mt-2 ${align === "end" ? "right-0" : "left-0"} ${className}
              overflow-hidden rounded-xl border hairline bg-base-200/95 p-1 shadow-float backdrop-blur-xl`}
          >
            {typeof children === "function" ? children({ close }) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const MenuItem = ({ icon: Icon, children, onClick, active, danger, trailing, ...rest }) => (
  <button
    type="button"
    role="menuitem"
    onClick={onClick}
    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors duration-150
      ${danger ? "text-error hover:bg-error/10" : active ? "bg-base-content/[0.07] text-base-content" : "text-base-content/80 hover:bg-base-content/[0.06] hover:text-base-content"}`}
    {...rest}
  >
    {Icon && <Icon className="size-4 shrink-0 opacity-70" strokeWidth={1.75} />}
    <span className="flex-1 truncate">{children}</span>
    {trailing}
  </button>
);

export default Popover;
