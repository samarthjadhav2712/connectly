import { UsersIcon } from "lucide-react";
import EmptyState from "./ui/EmptyState";

const NoFriendsFound = ({ action, compact }) => (
  <EmptyState
    icon={UsersIcon}
    compact={compact}
    title="No language partners yet"
    description="Send a friend request to a learner below. Once they accept, you can chat and call right here."
    action={action}
  />
);

export default NoFriendsFound;
