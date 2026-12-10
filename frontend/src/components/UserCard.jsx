import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, LoaderIcon, MapPinIcon, UserPlusIcon } from "lucide-react";
import Avatar from "./ui/Avatar";
import LanguageChip from "./ui/LanguageChip";
import { fadeUp } from "../lib/motion";

/** Recommended learner card with send-request action. */
const UserCard = ({ user, requested, pending, onRequest, isMatch }) => (
  <motion.article
    variants={fadeUp}
    whileHover={{ y: -3 }}
    transition={{ type: "spring", stiffness: 380, damping: 30 }}
    className="surface relative flex flex-col p-5 transition-colors duration-200 hover:border-base-content/15 hover:bg-base-200"
  >
    {isMatch && (
      <span className="absolute right-4 top-4 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-primary">
        Perfect match
      </span>
    )}

    <div className={`flex items-center gap-3.5 ${isMatch ? "pr-24" : ""}`}>
      <Avatar user={user} size="lg" />
      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-semibold tracking-tight">{user.fullName}</h3>
        {user.location && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-subtle">
            <MapPinIcon className="size-3 shrink-0" strokeWidth={2} />
            <span className="truncate">{user.location}</span>
          </p>
        )}
      </div>
    </div>

    <p className={`mt-4 line-clamp-2 min-h-10 text-sm leading-5 ${user.bio ? "text-muted" : "italic text-subtle"}`}>
      {user.bio || "No bio yet."}
    </p>

    <div className="mt-4 flex flex-wrap gap-1.5">
      <LanguageChip language={user.nativeLanguage} variant="native" />
      <LanguageChip language={user.learningLanguage} variant="learning" />
    </div>

    <button
      type="button"
      onClick={() => onRequest(user._id)}
      disabled={requested || pending}
      aria-live="polite"
      className={`btn mt-5 w-full ${requested ? "btn-quiet !text-success disabled:!bg-success/10 disabled:!border-success/20" : "btn-primary"}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={requested ? "sent" : pending ? "pending" : "idle"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center gap-2"
        >
          {requested ? (
            <>
              <CheckIcon className="size-4" strokeWidth={2.25} /> Request sent
            </>
          ) : pending ? (
            <>
              <LoaderIcon className="size-4 animate-spin" /> Sending…
            </>
          ) : (
            <>
              <UserPlusIcon className="size-4" strokeWidth={2} /> Send friend request
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  </motion.article>
);

export default memo(UserCard);
