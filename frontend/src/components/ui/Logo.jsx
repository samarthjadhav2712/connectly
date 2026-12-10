import { Link } from "react-router";

export const LogoMark = ({ className = "size-7" }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect width="32" height="32" rx="8" className="fill-base-content" />
    <path
      d="M7 11.5A4.5 4.5 0 0 1 11.5 7h5A4.5 4.5 0 0 1 21 11.5v1A4.5 4.5 0 0 1 16.5 17H12l-3.2 2.4A.5.5 0 0 1 8 19v-2.6A4.5 4.5 0 0 1 7 13.6z"
      className="fill-primary"
    />
    <path
      d="M25 18.5a4.5 4.5 0 0 0-4.5-4.5H20v.5a6 6 0 0 1-6 6h-1.2a4.5 4.5 0 0 0 4.2 3h3.6l3.2 2.4a.5.5 0 0 0 .8-.4v-2.6a4.5 4.5 0 0 0 .4-2z"
      className="fill-secondary"
    />
  </svg>
);

const Logo = ({ to = "/", className = "", size = "md" }) => {
  const text = size === "lg" ? "text-xl" : "text-[17px]";
  const mark = size === "lg" ? "size-8" : "size-7";
  return (
    <Link
      to={to}
      aria-label="Connectly home"
      className={`group inline-flex items-center gap-2.5 rounded-lg ${className}`}
    >
      <LogoMark className={`${mark} transition-transform duration-300 ease-out-expo group-hover:-rotate-6`} />
      <span className={`${text} font-semibold tracking-[-0.03em]`}>Connectly</span>
    </Link>
  );
};

export default Logo;
