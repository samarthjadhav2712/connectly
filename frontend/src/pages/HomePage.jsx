import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ArrowRightIcon, ArrowRightLeftIcon, BellIcon, CompassIcon, UsersIcon } from "lucide-react";
import { getUserFriends, getOutgoingFriendReqs, sendFriendRequest, getRecommendedUsers } from "../lib/api";
import useAuthUser from "../hooks/useAuthUser";
import useFriendRequests from "../hooks/useFriendRequests";
import FriendCard from "../components/FriendCard";
import UserCard from "../components/UserCard";
import NoFriendsFound from "../components/NoFriendsFound";
import EmptyState from "../components/ui/EmptyState";
import PageHeader, { SectionHeader } from "../components/ui/PageHeader";
import LanguageFlag from "../components/LanguageFlag";
import { FriendCardSkeleton, SkeletonGrid, UserCardSkeleton } from "../components/ui/Skeletons";
import { capitalize, firstName, timeOfDayGreeting } from "../lib/format";
import { fadeUp, stagger } from "../lib/motion";

const FRIENDS_PREVIEW = 6;

const StatTile = ({ label, value, icon: Icon, children }) => (
  <motion.div variants={fadeUp} className="surface flex items-center gap-4 p-4">
    <div className="grid size-10 shrink-0 place-items-center rounded-xl border hairline bg-base-100">
      <Icon className="size-[18px] text-base-content/60" strokeWidth={1.75} />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-subtle">{label}</p>
      {children || <p className="mt-0.5 text-lg font-semibold tabular-nums tracking-tight">{value}</p>}
    </div>
  </motion.div>
);

const HomePage = () => {
  const queryClient = useQueryClient();
  const { authUser } = useAuthUser();

  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });

  const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getRecommendedUsers,
  });

  const { data: outgoingFriendReqs } = useQuery({
    queryKey: ["outgoingFriendReqs"],
    queryFn: getOutgoingFriendReqs,
  });

  const { data: friendRequests } = useFriendRequests();
  const incomingCount = friendRequests?.incomingReqs?.length || 0;

  const {
    mutate: sendRequestMutation,
    isPending,
    variables: pendingUserId,
  } = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: () => {
      toast.success("Friend request sent");
      queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Couldn't send the request"),
  });

  const outgoingRequestIds = useMemo(() => {
    const ids = new Set();
    (outgoingFriendReqs || []).forEach((req) => {
      if (req.recipient?._id) ids.add(req.recipient._id);
    });
    return ids;
  }, [outgoingFriendReqs]);

  // Perfect matches (they speak what you learn, and learn what you speak) first.
  const sortedRecommendations = useMemo(() => {
    const isMatch = (u) =>
      !!authUser?.learningLanguage &&
      u.nativeLanguage?.toLowerCase() === authUser.learningLanguage.toLowerCase() &&
      u.learningLanguage?.toLowerCase() === authUser.nativeLanguage?.toLowerCase();
    return recommendedUsers
      .map((u) => ({ user: u, match: isMatch(u) }))
      .sort((a, b) => Number(b.match) - Number(a.match));
  }, [recommendedUsers, authUser]);

  const visibleFriends = friends.slice(0, FRIENDS_PREVIEW);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader
        eyebrow={today}
        title={`${timeOfDayGreeting()}${authUser?.fullName ? `, ${firstName(authUser.fullName)}` : ""}`}
        description="Pick up a conversation with a partner, or find someone new to practise with."
        actions={
          <Link to="/notifications" className="btn btn-quiet btn-sm">
            <BellIcon className="size-4" strokeWidth={1.75} />
            Friend requests
            {incomingCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 font-mono text-2xs text-primary-content">
                {incomingCount}
              </span>
            )}
          </Link>
        }
      />

      {/* Overview */}
      <motion.div
        variants={stagger(0.06, 0.1)}
        initial="hidden"
        animate="show"
        className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <StatTile label="Language partners" value={loadingFriends ? "—" : friends.length} icon={UsersIcon} />
        <StatTile label="Pending requests" value={incomingCount} icon={BellIcon} />
        <StatTile label="Your exchange" icon={ArrowRightLeftIcon}>
          <p className="mt-0.5 flex items-center gap-2 truncate text-sm font-medium">
            <LanguageFlag language={authUser?.nativeLanguage} />
            {capitalize(authUser?.nativeLanguage) || "—"}
            <ArrowRightIcon className="size-3.5 text-subtle" />
            <LanguageFlag language={authUser?.learningLanguage} />
            {capitalize(authUser?.learningLanguage) || "—"}
          </p>
        </StatTile>
      </motion.div>

      {/* Friends */}
      <section className="mt-12" aria-labelledby="friends-heading">
        <SectionHeader
          title={<span id="friends-heading">Your partners</span>}
          count={loadingFriends ? undefined : friends.length}
          action={
            friends.length > FRIENDS_PREVIEW && (
              <Link to="/friends" className="group inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-base-content">
                View all
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )
          }
        />

        {loadingFriends ? (
          <SkeletonGrid count={3} Item={FriendCardSkeleton} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" />
        ) : friends.length === 0 ? (
          <NoFriendsFound compact />
        ) : (
          <motion.div
            variants={stagger(0.05)}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
          >
            {visibleFriends.map((friend, index) => (
              <FriendCard key={friend._id || `friend-${index}`} friend={friend} />
            ))}
          </motion.div>
        )}
      </section>

      {/* Discover */}
      <section className="mt-14" aria-labelledby="discover-heading">
        <SectionHeader
          title={<span id="discover-heading">Meet new learners</span>}
          description="Partners picked for your language exchange."
        />

        {loadingUsers ? (
          <SkeletonGrid count={3} Item={UserCardSkeleton} className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" />
        ) : sortedRecommendations.length === 0 ? (
          <EmptyState
            icon={CompassIcon}
            compact
            title="No recommendations right now"
            description="You've met everyone for now. Check back soon, since new learners join every day."
          />
        ) : (
          <motion.div
            variants={stagger(0.05)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-40px" }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {sortedRecommendations.map(({ user, match }, index) => (
              <UserCard
                key={user._id || `recommended-${index}`}
                user={user}
                isMatch={match}
                requested={outgoingRequestIds.has(user._id)}
                pending={isPending && pendingUserId === user._id}
                onRequest={sendRequestMutation}
              />
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
