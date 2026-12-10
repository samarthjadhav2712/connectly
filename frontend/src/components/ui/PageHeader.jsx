import { motion } from "framer-motion";
import { fadeUp, stagger } from "../../lib/motion";

/** Consistent page title block: eyebrow, title, description, actions. */
const PageHeader = ({ eyebrow, title, description, actions, as: Heading = "h1" }) => (
  <motion.header
    variants={stagger(0.06)}
    initial="hidden"
    animate="show"
    className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
  >
    <div className="min-w-0">
      {eyebrow && (
        <motion.p variants={fadeUp} className="eyebrow mb-2">
          {eyebrow}
        </motion.p>
      )}
      <motion.div variants={fadeUp}>
        <Heading className="text-2xl font-semibold tracking-[-0.03em] sm:text-[28px] sm:leading-9">{title}</Heading>
      </motion.div>
      {description && (
        <motion.p variants={fadeUp} className="mt-1.5 max-w-xl text-sm text-muted text-pretty sm:text-[15px]">
          {description}
        </motion.p>
      )}
    </div>
    {actions && (
      <motion.div variants={fadeUp} className="flex shrink-0 items-center gap-2">
        {actions}
      </motion.div>
    )}
  </motion.header>
);

export const SectionHeader = ({ title, description, action, count }) => (
  <div className="mb-4 flex items-end justify-between gap-4">
    <div className="min-w-0">
      <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
        {title}
        {typeof count === "number" && (
          <span className="rounded-md bg-base-content/[0.06] px-1.5 py-0.5 font-mono text-2xs text-base-content/60">
            {count}
          </span>
        )}
      </h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>
);

export default PageHeader;
