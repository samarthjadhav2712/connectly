import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeftIcon } from "lucide-react";
import Logo from "../components/ui/Logo";
import { fadeUp, stagger } from "../lib/motion";

const NotFoundPage = () => (
  <div className="relative flex min-h-dvh flex-col overflow-hidden bg-base-100">
    <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
    <header className="relative flex h-16 items-center px-5 sm:px-8">
      <Logo />
    </header>
    <motion.main
      variants={stagger(0.08)}
      initial="hidden"
      animate="show"
      className="relative flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center"
    >
      <motion.p variants={fadeUp} className="font-display text-[120px] italic leading-none text-base-content/15 sm:text-[160px]">
        404
      </motion.p>
      <motion.h1 variants={fadeUp} className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
        This page got lost in translation
      </motion.h1>
      <motion.p variants={fadeUp} className="mt-2 max-w-sm text-sm text-muted">
        The link may be broken, or the page may have moved.
      </motion.p>
      <motion.div variants={fadeUp} className="mt-8">
        <Link to="/" className="btn btn-primary">
          <ArrowLeftIcon className="size-4" />
          Back to Connectly
        </Link>
      </motion.div>
    </motion.main>
  </div>
);

export default NotFoundPage;
