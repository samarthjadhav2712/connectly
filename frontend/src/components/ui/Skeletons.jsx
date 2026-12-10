/** Skeleton placeholders that mirror the real card layouts (no layout shift). */

export const FriendCardSkeleton = () => (
  <div className="surface p-4" aria-hidden="true">
    <div className="flex items-center gap-3">
      <div className="skeleton-block size-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton-block h-3.5 w-2/3" />
        <div className="skeleton-block h-3 w-1/3" />
      </div>
    </div>
    <div className="mt-4 flex gap-1.5">
      <div className="skeleton-block h-6 w-24 rounded-badge" />
      <div className="skeleton-block h-6 w-24 rounded-badge" />
    </div>
    <div className="skeleton-block mt-4 h-9 w-full rounded-btn" />
  </div>
);

export const UserCardSkeleton = () => (
  <div className="surface p-5" aria-hidden="true">
    <div className="flex items-center gap-3.5">
      <div className="skeleton-block size-12 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton-block h-4 w-1/2" />
        <div className="skeleton-block h-3 w-1/3" />
      </div>
    </div>
    <div className="mt-5 space-y-2">
      <div className="skeleton-block h-3 w-full" />
      <div className="skeleton-block h-3 w-4/5" />
    </div>
    <div className="mt-5 flex gap-1.5">
      <div className="skeleton-block h-6 w-24 rounded-badge" />
      <div className="skeleton-block h-6 w-28 rounded-badge" />
    </div>
    <div className="skeleton-block mt-5 h-10 w-full rounded-btn" />
  </div>
);

export const RowSkeleton = () => (
  <div className="surface flex items-center gap-3 p-4" aria-hidden="true">
    <div className="skeleton-block size-11 rounded-full" />
    <div className="flex-1 space-y-2">
      <div className="skeleton-block h-3.5 w-40 max-w-full" />
      <div className="skeleton-block h-3 w-56 max-w-full" />
    </div>
    <div className="skeleton-block h-8 w-20 rounded-btn" />
  </div>
);

export const SkeletonGrid = ({ count = 6, Item = FriendCardSkeleton, className = "" }) => (
  <div className={className} role="status" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <Item key={i} />
    ))}
  </div>
);
