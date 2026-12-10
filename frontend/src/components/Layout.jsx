import { useLocation } from "react-router";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import MobileNav from "./MobileNav";
import { EASE_OUT } from "../lib/motion";

/**
 * App shell. The sidebar/nav persist across route changes (same element type),
 * while the page content gets a short entrance transition keyed by route.
 */
const Layout = ({ children, showSidebar = false, fullBleed = false }) => {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-dvh bg-base-100">
      {showSidebar && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar showSidebar={showSidebar} />
        <motion.main
          key={pathname}
          id="main"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className={`flex-1 ${fullBleed ? "flex min-h-0 flex-col" : ""} ${showSidebar ? "pb-24 lg:pb-0" : ""}`}
        >
          {children}
        </motion.main>
      </div>
      {showSidebar && <MobileNav />}
    </div>
  );
};

export default Layout;
