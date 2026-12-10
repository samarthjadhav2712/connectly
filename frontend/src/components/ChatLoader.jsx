/** Chat-shaped skeleton shown while the Stream client connects. */
function ChatLoader() {
  return (
    <div className="flex flex-1 flex-col" role="status" aria-live="polite">
      <div className="flex items-center gap-3 border-b hairline px-4 py-3 sm:px-6">
        <div className="skeleton-block size-10 rounded-full" />
        <div className="space-y-2">
          <div className="skeleton-block h-3.5 w-36" />
          <div className="skeleton-block h-3 w-20" />
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-3 px-4 py-6 sm:px-8">
        <div className="skeleton-block h-10 w-56 rounded-2xl" />
        <div className="skeleton-block h-14 w-72 max-w-[80%] rounded-2xl" />
        <div className="skeleton-block ml-auto h-10 w-48 rounded-2xl" />
        <div className="skeleton-block h-10 w-40 rounded-2xl" />
        <div className="skeleton-block ml-auto h-16 w-64 max-w-[80%] rounded-2xl" />
      </div>
      <div className="border-t hairline px-4 py-4 sm:px-6">
        <div className="skeleton-block h-11 w-full rounded-xl" />
      </div>
      <span className="sr-only">Connecting to chat…</span>
    </div>
  );
}

export default ChatLoader;
