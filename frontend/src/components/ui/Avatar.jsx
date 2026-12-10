import { memo } from "react";
import { getAvatarSrc } from "../../lib/avatar";

const SIZES = {
  xs: "size-6",
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
  xl: "size-16",
  "2xl": "size-24",
};

const DOT = {
  xs: "size-2",
  sm: "size-2.5",
  md: "size-3",
  lg: "size-3",
  xl: "size-3.5",
  "2xl": "size-4",
};

/** User avatar backed by the existing avatar cache/generator. */
const Avatar = ({ user, src, size = "md", online = false, className = "" }) => {
  const image = src || getAvatarSrc(user);
  return (
    <span className={`relative inline-flex shrink-0 ${SIZES[size]} ${className}`}>
      <img
        src={image}
        alt={user?.fullName ? `${user.fullName}` : "User avatar"}
        className="size-full rounded-full object-cover ring-1 ring-base-content/10"
        draggable={false}
      />
      {online && (
        <span
          className={`absolute bottom-0 right-0 ${DOT[size]} rounded-full bg-success ring-2 ring-base-200`}
          aria-label="Online"
        />
      )}
    </span>
  );
};

export default memo(Avatar);
