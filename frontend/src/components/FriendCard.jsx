import { memo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { MessageCircleIcon } from "lucide-react";
import Avatar from "./ui/Avatar";
import LanguageChip from "./ui/LanguageChip";
import { fadeUp } from "../lib/motion";

const FriendCard = ({ friend }) => (
  <motion.article
    variants={fadeUp}
    whileHover={{ y: -2 }}
    transition={{ type: "spring", stiffness: 400, damping: 30 }}
    className="group surface flex flex-col p-4 transition-colors duration-200 hover:border-base-content/15 hover:bg-base-200"
  >
    <div className="flex items-center gap-3">
      <Avatar user={friend} size="md" />
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold tracking-tight">{friend?.fullName}</h3>
        <p className="text-xs text-subtle">Language partner</p>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap gap-1.5">
      <LanguageChip language={friend?.nativeLanguage} variant="native" />
      <LanguageChip language={friend?.learningLanguage} variant="learning" />
    </div>

    <Link
      to={`/chat/${friend?._id}`}
      className="btn btn-quiet btn-sm mt-4 w-full group-hover:border-primary/30 group-hover:text-primary"
    >
      <MessageCircleIcon className="size-4" strokeWidth={1.75} />
      Message
    </Link>
  </motion.article>
);

export default memo(FriendCard);
