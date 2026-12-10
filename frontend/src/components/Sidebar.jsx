import { Link, useLocation } from "react-router";
import { motion } from "framer-motion";
import { LogOutIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import useFriendRequests from "../hooks/useFriendRequests";
import useLogout from "../hooks/useLogout";
import Logo from "./ui/Logo";
import Avatar from "./ui/Avatar";
import LanguageFlag from "./LanguageFlag";
import { NAV_ITEMS, isActivePath } from "./navigation";
import { capitalize } from "../lib/format";
import { spring } from "../lib/motion";

const Sidebar = () => {
  const { authUser } = useAuthUser();
  const { pathname } = useLocation();
  const { data } = useFriendRequests();
  const { logout, isLoggingOut } = useLogout();
  const requestCount = data?.incomingReqs?.length || 0;

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r hairline bg-base-200/40 lg:flex">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>

      <nav aria-label="Primary" className="flex-1 px-3 pt-2">
        <p className="eyebrow px-3 pb-2">Workspace</p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => {
            const active = isActivePath(pathname, to);
            return (
              <li key={to}>
                <Link
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150
                    ${active ? "text-base-content" : "text-base-content/60 hover:text-base-content"}`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active"
                      transition={spring}
                      className="absolute inset-0 rounded-lg border hairline bg-base-content/[0.06]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className={`relative size-[18px] ${active ? "text-primary" : ""}`} strokeWidth={1.75} />
                  <span className="relative flex-1">{label}</span>
                  {badge === "requests" && requestCount > 0 && (
                    <span className="relative grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 font-mono text-2xs font-medium text-primary-content">
                      {requestCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="m-3 rounded-xl border hairline bg-base-100/60 p-3">
        <div className="flex items-center gap-3">
          <Avatar user={authUser} size="md" online />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{authUser?.fullName}</p>
            {authUser?.learningLanguage ? (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-subtle">
                <LanguageFlag language={authUser.learningLanguage} />
                <span className="truncate">Learning {capitalize(authUser.learningLanguage)}</span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-success">Online</p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            disabled={isLoggingOut}
            className="icon-btn size-8"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOutIcon className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
