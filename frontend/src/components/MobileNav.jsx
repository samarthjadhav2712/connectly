import { Link, useLocation } from "react-router";
import { motion } from "framer-motion";
import useFriendRequests from "../hooks/useFriendRequests";
import { NAV_ITEMS, isActivePath } from "./navigation";
import { spring } from "../lib/motion";

/** Bottom tab bar for small screens (the sidebar is desktop-only). */
const MobileNav = () => {
  const { pathname } = useLocation();
  const { data } = useFriendRequests();
  const requestCount = data?.incomingReqs?.length || 0;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t hairline bg-base-100/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => {
          const active = isActivePath(pathname, to);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors
                  ${active ? "text-base-content" : "text-base-content/50"}`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-active"
                    transition={spring}
                    className="absolute top-0 h-0.5 w-10 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
                <span className="relative">
                  <Icon className={`size-5 ${active ? "text-primary" : ""}`} strokeWidth={1.75} />
                  {badge === "requests" && requestCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] text-primary-content">
                      {requestCount}
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileNav;
