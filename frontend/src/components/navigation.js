import { BellIcon, HomeIcon, UsersIcon } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/friends", label: "Friends", icon: UsersIcon },
  { to: "/notifications", label: "Notifications", icon: BellIcon, badge: "requests" },
];

export const isActivePath = (current, to) => (to === "/" ? current === "/" : current.startsWith(to));
