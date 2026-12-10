import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { Channel, Chat, MessageInput, MessageList, Thread, Window, useChannelStateContext } from "stream-chat-react";
import { WifiOffIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import { getStreamToken } from "../lib/api";
import ChatLoader from "../components/ChatLoader";
import CallButton from "../components/CallButton";
import EmptyState from "../components/ui/EmptyState";
import { getAvatarSrc } from "../lib/avatar";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_KEY;

/** Custom channel header: partner identity, presence, and call action. */
const ChatHeader = ({ selfId, onVideoCall }) => {
  const { channel, members } = useChannelStateContext();
  const partner = Object.values(members || channel?.state?.members || {}).find((m) => m.user?.id !== selfId)?.user;
  const name = partner?.name || "Conversation";

  return (
    <div className="flex items-center gap-3 border-b hairline bg-base-100/80 px-4 py-3 backdrop-blur sm:px-6">
      <span className="relative inline-flex size-10 shrink-0">
        {partner?.image ? (
          <img src={partner.image} alt="" className="size-full rounded-full object-cover ring-1 ring-base-content/10" />
        ) : (
          <span className="grid size-full place-items-center rounded-full bg-base-300 text-sm font-semibold">
            {name.charAt(0)}
          </span>
        )}
        {partner?.online && (
          <span className="absolute bottom-0 right-0 size-3 rounded-full bg-success ring-2 ring-base-100" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold tracking-tight">{name}</h1>
        <p className={`text-xs ${partner?.online ? "text-success" : "text-subtle"}`}>
          {partner?.online ? "Online now" : "Language partner"}
        </p>
      </div>
      <CallButton handleVideoCall={onVideoCall} />
    </div>
  );
};

const ChatPage = () => {
  const { id: targetUserId } = useParams();
  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const { authUser } = useAuthUser();

  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });

  useEffect(() => {
    const initChat = async () => {
      if (!tokenData?.token || !authUser || !targetUserId) return;

      try {
        const client = StreamChat.getInstance(STREAM_API_KEY);

        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullName,
            image: getAvatarSrc(authUser),
          },
          tokenData.token
        );

        const channelId = [authUser._id, targetUserId].sort().join("-");
        const currChannel = client.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });
        await currChannel.watch();
        setChatClient(client);
        setChannel(currChannel);
      } catch (error) {
        console.error("Error initializing chat :", error);
        toast.error("Could not connect to chat, please try again.");
      } finally {
        setLoading(false);
      }
    };
    initChat();
  }, [tokenData, authUser, targetUserId]);

  const handleVideoCall = () => {
    if (channel) {
      const callUrl = `${window.location.origin}/call/${channel.id}`;

      channel.sendMessage({
        text: `I've started a video call , Join me here : ${callUrl}`,
      });

      toast.success("Video call link sent successfully!");
    }
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] justify-center">
      <div className="connectly-chat flex w-full max-w-5xl flex-col md:border-x md:hairline">
        {loading ? (
          <ChatLoader />
        ) : !chatClient || !channel ? (
          <div className="grid flex-1 place-items-center p-6">
            <div className="w-full max-w-md">
              <EmptyState
                icon={WifiOffIcon}
                title="Couldn't connect to chat"
                description="Check your connection and try again. If the problem continues, the chat service may be temporarily unavailable."
                action={
                  <div className="flex gap-2">
                    <button type="button" onClick={() => window.location.reload()} className="btn btn-primary btn-sm">
                      Retry
                    </button>
                    <Link to="/" className="btn btn-quiet btn-sm">
                      Back home
                    </Link>
                  </div>
                }
              />
            </div>
          </div>
        ) : (
          <Chat client={chatClient}>
            <Channel channel={channel}>
              <Window>
                <ChatHeader selfId={authUser?._id} onVideoCall={handleVideoCall} />
                <MessageList />
                <MessageInput focus />
              </Window>
              <Thread />
            </Channel>
          </Chat>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
