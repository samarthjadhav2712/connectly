import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CheckIcon, LoaderIcon, MessageCircleIcon, SparklesIcon, UserPlusIcon } from "lucide-react";
import { acceptFriendRequest } from "../lib/api";
import useFriendRequests from "../hooks/useFriendRequests";
import NoNotificationsFound from "../components/NoNotificationsFound";
import PageHeader, { SectionHeader } from "../components/ui/PageHeader";
import Avatar from "../components/ui/Avatar";
import LanguageChip from "../components/ui/LanguageChip";
import { RowSkeleton } from "../components/ui/Skeletons";
import { EASE_OUT, stagger } from "../lib/motion";

const row = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
  exit: { opacity: 0, x: 24, transition: { duration: 0.25, ease: EASE_OUT } },
};

const NotificationPage = () => {
  const queryClient = useQueryClient();
  const { data: friendRequests, isLoading } = useFriendRequests();

  const {
    mutate: acceptRequestMutation,
    isPending,
    variables: pendingId,
  } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      toast.success("You're now connected");
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Couldn't accept the request"),
  });

  const incomingRequests = friendRequests?.incomingReqs || [];
  const acceptedRequests = friendRequests?.acceptedReqs || [];
  const isEmpty = incomingRequests.length === 0 && acceptedRequests.length === 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Friend requests waiting for you, and people who accepted yours."
      />

      <div className="mt-8 space-y-10">
        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Loading notifications">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        ) : isEmpty ? (
          <NoNotificationsFound
            action={
              <Link to="/" className="btn btn-quiet btn-sm">
                Find learners
              </Link>
            }
          />
        ) : (
          <>
            {incomingRequests.length > 0 && (
              <section aria-labelledby="requests-heading">
                <SectionHeader
                  title={
                    <span id="requests-heading" className="flex items-center gap-2">
                      <UserPlusIcon className="size-4 text-primary" strokeWidth={2} />
                      Friend requests
                    </span>
                  }
                  count={incomingRequests.length}
                />
                <motion.ul variants={stagger(0.05)} initial="hidden" animate="show" className="space-y-2.5">
                  <AnimatePresence initial={false}>
                    {incomingRequests.map((request) => {
                      const busy = isPending && pendingId === request._id;
                      return (
                        <motion.li
                          key={request._id}
                          layout
                          variants={row}
                          exit="exit"
                          className="surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3.5">
                            <Avatar user={request.sender} size="lg" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{request.sender?.fullName}</p>
                              <p className="text-xs text-subtle">wants to practise with you</p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                <LanguageChip language={request.sender?.nativeLanguage} variant="native" />
                                <LanguageChip language={request.sender?.learningLanguage} variant="learning" />
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm w-full sm:w-auto"
                            disabled={busy}
                            onClick={() => acceptRequestMutation(request._id)}
                          >
                            {busy ? (
                              <LoaderIcon className="size-4 animate-spin" />
                            ) : (
                              <CheckIcon className="size-4" strokeWidth={2.25} />
                            )}
                            Accept
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </motion.ul>
              </section>
            )}

            {acceptedRequests.length > 0 && (
              <section aria-labelledby="connections-heading">
                <SectionHeader
                  title={
                    <span id="connections-heading" className="flex items-center gap-2">
                      <SparklesIcon className="size-4 text-secondary" strokeWidth={2} />
                      New connections
                    </span>
                  }
                />
                <motion.ul variants={stagger(0.05)} initial="hidden" animate="show" className="space-y-2.5">
                  {acceptedRequests.map((notification) => (
                    <motion.li key={notification._id} variants={row} className="surface flex items-center gap-3.5 p-4">
                      <Avatar user={notification.recipient} size="md" />
                      <p className="min-w-0 flex-1 text-sm text-muted">
                        <span className="font-semibold text-base-content">{notification.recipient?.fullName}</span>{" "}
                        accepted your friend request.
                      </p>
                      {notification.recipient?._id && (
                        <Link
                          to={`/chat/${notification.recipient._id}`}
                          className="btn btn-quiet btn-sm shrink-0"
                          aria-label={`Message ${notification.recipient?.fullName}`}
                        >
                          <MessageCircleIcon className="size-4" strokeWidth={1.75} />
                          <span className="hidden sm:inline">Message</span>
                        </Link>
                      )}
                    </motion.li>
                  ))}
                </motion.ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
