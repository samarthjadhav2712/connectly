import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeftIcon, BellIcon, HomeIcon, LogOutIcon, UsersIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import useFriendRequests from "../hooks/useFriendRequests";
import useLogout from "../hooks/useLogout";
import ThemeSelector from "./ThemeSelector";
import Logo from "./ui/Logo";
import Avatar from "./ui/Avatar";
import Popover, { MenuItem } from "./ui/Popover";
import LanguageChip from "./ui/LanguageChip";
import { NAV_ITEMS, isActivePath } from "./navigation";

const Navbar = ({ showSidebar = false }) => {
  const { authUser } = useAuthUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data } = useFriendRequests();
  const { logout, isLoggingOut } = useLogout();

  const isChatPage = pathname.startsWith("/chat");
  const requestCount = data?.incomingReqs?.length || 0;
  const current = NAV_ITEMS.find((item) => isActivePath(pathname, item.to));

  return (
    <header className="sticky top-0 z-30 border-b hairline bg-base-100/75 backdrop-blur-xl supports-[backdrop-filter]:bg-base-100/60">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex min-w-0 items-center gap-3">
          {isChatPage ? (
            <>
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
                className="icon-btn"
                aria-label="Go back"
              >
                <ArrowLeftIcon className="size-[18px]" strokeWidth={1.75} />
              </button>
              <Logo />
            </>
          ) : (
            <>
              <span className={showSidebar ? "lg:hidden" : ""}>
                <Logo />
              </span>
              {showSidebar && current && (
                <p className="hidden items-center gap-2 text-sm text-muted lg:flex">
                  <current.icon className="size-4" strokeWidth={1.75} />
                  <span className="font-medium text-base-content">{current.label}</span>
                </p>
              )}
            </>
          )}
        </div>

        {/* Right */}
        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <Link
            to="/notifications"
            className="icon-btn relative"
            aria-label={requestCount ? `Notifications, ${requestCount} pending` : "Notifications"}
          >
            <BellIcon className="size-[18px]" strokeWidth={1.75} />
            {requestCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex size-2">
                <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-primary" />
                <span className="relative inline-flex size-2 rounded-full bg-primary ring-2 ring-base-100" />
              </span>
            )}
          </Link>

          <ThemeSelector />

          <span className="mx-1 hidden h-5 w-px bg-base-content/10 sm:block" aria-hidden="true" />

          <Popover
            label="Account menu"
            className="w-72"
            trigger={(props, open) => (
              <button
                {...props}
                className={`flex items-center rounded-full p-0.5 transition-shadow duration-200 ${open ? "ring-2 ring-primary/40" : "hover:ring-2 hover:ring-base-content/10"}`}
              >
                <Avatar user={authUser} size="sm" />
              </button>
            )}
          >
            {({ close }) => (
              <>
                <div className="flex items-center gap-3 px-2.5 pb-3 pt-2.5">
                  <Avatar user={authUser} size="md" online />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{authUser?.fullName}</p>
                    <p className="truncate text-xs text-subtle">{authUser?.email}</p>
                  </div>
                </div>
                {(authUser?.nativeLanguage || authUser?.learningLanguage) && (
                  <div className="flex flex-wrap gap-1.5 px-2.5 pb-3">
                    <LanguageChip language={authUser?.nativeLanguage} variant="native" showLabel={false} />
                    <LanguageChip language={authUser?.learningLanguage} variant="learning" showLabel={false} />
                  </div>
                )}
                <div className="my-1 h-px bg-base-content/[0.08]" />
                <MenuItem icon={HomeIcon} onClick={() => { close(); navigate("/"); }}>Home</MenuItem>
                <MenuItem icon={UsersIcon} onClick={() => { close(); navigate("/friends"); }}>Friends</MenuItem>
                <div className="my-1 h-px bg-base-content/[0.08]" />
                <MenuItem icon={LogOutIcon} danger disabled={isLoggingOut} onClick={() => { close(); logout(); }}>
                  {isLoggingOut ? "Signing out…" : "Sign out"}
                </MenuItem>
              </>
            )}
          </Popover>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
