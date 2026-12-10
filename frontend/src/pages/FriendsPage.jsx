import { useDeferredValue, useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangleIcon, CompassIcon, SearchIcon, SearchXIcon, XIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import { getUserFriends } from "../lib/api";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import { FriendCardSkeleton, SkeletonGrid } from "../components/ui/Skeletons";
import { stagger } from "../lib/motion";

const FriendsPage = () => {
  const { authUser } = useAuthUser();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const { data: friends, isLoading, error, refetch } = useQuery({
    queryKey: ["friends", authUser?._id],
    queryFn: getUserFriends,
    enabled: !!authUser,
  });

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!friends || !q) return friends || [];
    return friends.filter((f) =>
      [f.fullName, f.nativeLanguage, f.learningLanguage].some((v) => v?.toLowerCase().includes(q))
    );
  }, [friends, deferredQuery]);

  const hasFriends = friends && friends.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader
        eyebrow="Network"
        title="Your friends"
        description="Everyone you practise with, in one place. Open a chat to start a conversation or a video call."
      />

      {hasFriends && (
        <div className="relative mt-8 max-w-sm">
          <label htmlFor="friend-search" className="sr-only">
            Search friends
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input
            id="friend-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or language"
            className="input input-bordered w-full pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="icon-btn absolute right-1 top-1/2 size-8 -translate-y-1/2"
              aria-label="Clear search"
            >
              <XIcon className="size-4" />
            </button>
          )}
        </div>
      )}

      <div className="mt-6">
        {isLoading && (
          <SkeletonGrid count={6} Item={FriendCardSkeleton} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" />
        )}

        {error && (
          <EmptyState
            icon={AlertTriangleIcon}
            title="We couldn't load your friends"
            description={error.response?.data?.message || error.message}
            action={
              <button type="button" onClick={() => refetch()} className="btn btn-quiet btn-sm">
                Try again
              </button>
            }
          />
        )}

        {friends &&
          (friends.length === 0 ? (
            <NoFriendsFound
              action={
                <Link to="/" className="btn btn-primary btn-sm">
                  <CompassIcon className="size-4" strokeWidth={1.75} />
                  Discover learners
                </Link>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={SearchXIcon}
              compact
              title="No matches"
              description={`Nobody in your network matches “${deferredQuery}”.`}
            />
          ) : (
            <motion.div
              variants={stagger(0.04)}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
            >
              {filtered.map((friend) => (
                <FriendCard key={friend._id} friend={friend} />
              ))}
            </motion.div>
          ))}
      </div>
    </div>
  );
};

export default FriendsPage;
