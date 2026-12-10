import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { PhoneOffIcon } from "lucide-react";
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";

import useAuthUser from "../hooks/useAuthUser";
import { getStreamToken } from "../lib/api";
import { getAvatarSrc } from "../lib/avatar";
import PageLoader from "../components/PageLoader";
import { LogoMark } from "../components/ui/Logo";
import { EASE_OUT } from "../lib/motion";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_KEY;

const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const { authUser, isLoading } = useAuthUser();

  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });

  useEffect(() => {
    let videoClient;
    let callInstance;

    const initCall = async () => {
      if (!tokenData || !authUser || !callId) return;

      try {
        const user = {
          id: authUser._id,
          name: authUser.fullName,
          image: getAvatarSrc(authUser),
        };

        videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user,
          token: tokenData.token,
        });

        callInstance = videoClient.call("default", callId);
        await callInstance.join({ create: true });

        setClient(videoClient);
        setCall(callInstance);
      } catch (error) {
        console.error("Error joining call : ", error);
        toast.error("Could not join the call , Please try again !");
      } finally {
        setIsConnecting(false);
      }
    };

    initCall();

    return () => {
      callInstance?.leave();
      videoClient?.disconnectUser();
    };
  }, [tokenData, authUser, callId]);

  if (isLoading || isConnecting) return <PageLoader label="Joining call" />;

  return (
    <div className="connectly-call relative flex h-dvh flex-col overflow-hidden bg-[#07070a] text-zinc-100">
      {/* ambient stage light */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="glow-primary absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 opacity-60" />
      </div>

      <header className="relative z-10 flex h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Connectly home">
          <LogoMark className="size-7" />
          <span className="text-[15px] font-semibold tracking-[-0.03em]">Connectly</span>
        </Link>
        {client && call && (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-red-500" />
              <span className="relative inline-flex size-2 rounded-full bg-red-500" />
            </span>
            Live
          </span>
        )}
      </header>

      <motion.div
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="relative z-10 flex min-h-0 flex-1 flex-col"
      >
        {client && call ? (
          <StreamVideo client={client}>
            <StreamCall call={call}>
              <CallContent />
            </StreamCall>
          </StreamVideo>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center">
            <div className="max-w-sm">
              <div className="mx-auto mb-5 grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/5">
                <PhoneOffIcon className="size-5 text-zinc-400" strokeWidth={1.75} />
              </div>
              <h1 className="text-[15px] font-semibold">Couldn't start the call</h1>
              <p className="mt-1.5 text-sm text-zinc-400">
                Please refresh the page or try again in a moment. Check that your camera and microphone are available.
              </p>
              <div className="mt-6 flex justify-center gap-2">
                <button type="button" onClick={() => window.location.reload()} className="btn btn-primary btn-sm">
                  Try again
                </button>
                <Link to="/" className="btn btn-sm border-white/10 bg-white/5 text-zinc-100 hover:bg-white/10">
                  Back home
                </Link>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

const CallContent = () => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  // Navigate in an effect: calling navigate() during render is a React anti-pattern.
  useEffect(() => {
    if (callingState === CallingState.LEFT) navigate("/");
  }, [callingState, navigate]);

  if (callingState === CallingState.LEFT) return null;

  return (
    <StreamTheme className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 px-2 sm:px-6">
        <SpeakerLayout participantsBarPosition="bottom" />
      </div>
      <div className="flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-1 shadow-float backdrop-blur-xl">
          <CallControls />
        </div>
      </div>
    </StreamTheme>
  );
};

export default CallPage;
