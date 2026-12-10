import { useQuery } from "@tanstack/react-query";
import { getFriendRequests } from "../lib/api";

/** Shared friend-request query (same cache key as the notifications page). */
const useFriendRequests = (options = {}) =>
  useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
    ...options,
  });

export default useFriendRequests;
