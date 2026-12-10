import { Link } from "react-router";
import { motion } from "framer-motion";
import Logo from "./ui/Logo";
import ConversationShowcase from "./marketing/ConversationShowcase";
import { fadeUp, stagger } from "../lib/motion";

/** Split-screen frame shared by sign in and sign up. */
const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="grid min-h-dvh bg-base-100 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    {/* Form column */}
    <div className="flex flex-col px-5 py-6 sm:px-10">
      <div className="flex items-center justify-between">
        <Logo />
        <Link to="/" className="text-sm text-muted transition-colors hover:text-base-content">
          ← Back to site
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center py-10">
        <motion.div variants={stagger(0.07)} initial="hidden" animate="show" className="w-full max-w-[380px]">
          <motion.div variants={fadeUp}>
            <h1 className="text-[28px] font-semibold leading-9 tracking-[-0.035em]">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] text-muted text-pretty">{subtitle}</p>}
          </motion.div>
          <motion.div variants={fadeUp} className="mt-8">
            {children}
          </motion.div>
          {footer && (
            <motion.div variants={fadeUp} className="mt-8 text-center text-sm text-muted">
              {footer}
            </motion.div>
          )}
        </motion.div>
      </div>

      <p className="text-center text-xs text-subtle sm:text-left">© {new Date().getFullYear()} Connectly</p>
    </div>

    {/* Showcase column */}
    <div className="relative hidden overflow-hidden border-l hairline bg-base-200/60 lg:block">
      <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="glow-primary absolute -left-20 top-10 size-[480px]" aria-hidden="true" />
      <div className="glow-secondary absolute -bottom-20 right-0 size-[420px]" aria-hidden="true" />

      <div className="relative flex h-full flex-col justify-center px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <ConversationShowcase />
          <motion.blockquote
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-16"
          >
            <p className="font-display text-[28px] leading-[1.15] tracking-[-0.01em] text-base-content/90">
              “The fastest way to a new language is a real conversation with a friend.”
            </p>
            <footer className="mt-4 text-sm text-muted">Practise with native speakers, face to face.</footer>
          </motion.blockquote>
        </div>
      </div>
    </div>
  </div>
);

export default AuthShell;
