import { BellIcon } from "lucide-react";
import EmptyState from "./ui/EmptyState";

function NoNotificationsFound({ action }) {
  return (
    <EmptyState
      icon={BellIcon}
      title="You're all caught up"
      description="Friend requests and new connections will show up here."
      action={action}
    />
  );
}

export default NoNotificationsFound;
