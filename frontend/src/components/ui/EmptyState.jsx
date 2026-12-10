import { motion } from "framer-motion";
import { fadeUp } from "../../lib/motion";

/** Calm, centered empty state with an icon medallion and optional action. */
const EmptyState = ({ icon: Icon, title, description, action, compact = false }) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    animate="show"
    className={`surface relative overflow-hidden text-center ${compact ? "px-6 py-10" : "px-6 py-16"}`}
  >
    <div className="bg-grid mask-fade-b pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
    <div className="relative mx-auto flex max-w-sm flex-col items-center">
      {Icon && (
        <div className="mb-5 grid size-12 place-items-center rounded-2xl border hairline bg-base-100 shadow-soft">
          <Icon className="size-5 text-base-content/60" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-muted text-pretty">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  </motion.div>
);

export default EmptyState;
