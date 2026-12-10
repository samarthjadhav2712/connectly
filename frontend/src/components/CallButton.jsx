import { VideoIcon } from "lucide-react";

function CallButton({ handleVideoCall, disabled }) {
  return (
    <button
      type="button"
      onClick={handleVideoCall}
      disabled={disabled}
      className="btn btn-primary btn-sm"
      aria-label="Start a video call"
    >
      <VideoIcon className="size-4" strokeWidth={2} />
      <span className="hidden sm:inline">Video call</span>
    </button>
  );
}

export default CallButton;
