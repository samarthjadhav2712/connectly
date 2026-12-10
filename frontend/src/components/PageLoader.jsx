import { motion } from "framer-motion";
import { LogoMark } from "./ui/Logo";

/** Full-screen branded loader. Theme is applied on <html>, so no data-theme needed. */
const PageLoader = ({ label = "Loading" }) => (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-base-100" role="status" aria-live="polite">
    <div className="relative grid place-items-center">
      <span className="absolute size-14 animate-pulse-ring rounded-2xl bg-primary/25" aria-hidden="true" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <LogoMark className="size-11" />
      </motion.div>
    </div>
    <div className="h-0.5 w-24 overflow-hidden rounded-full bg-base-content/10" aria-hidden="true">
      <motion.div
        className="h-full w-1/2 rounded-full bg-primary"
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
    <span className="sr-only">{label}</span>
  </div>
);

export default PageLoader;
