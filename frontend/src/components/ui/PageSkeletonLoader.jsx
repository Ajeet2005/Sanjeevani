/*
 * PageSkeletonLoader.jsx — Clean Shimmer Skeleton Loader for Inner Pages
 * Used by React.Suspense and non-home route transitions so pages feel fast & responsive.
 */
export default function PageSkeletonLoader() {
  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in-up"
      role="status"
      aria-label="Loading page content"
    >
      {/* Top Hero / Header Banner Skeleton */}
      <div className="rounded-3xl bg-white border border-gray-100 p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="skeleton h-4 w-32" />
        <div className="skeleton h-8 w-2/3 sm:w-1/2" />
        <div className="skeleton h-4 w-5/6 sm:w-2/3" />
        <div className="flex gap-3 pt-2">
          <div className="skeleton h-10 w-36 rounded-xl" />
          <div className="skeleton h-10 w-28 rounded-xl" />
        </div>
      </div>

      {/* Filter Pills Row Skeleton */}
      <div className="flex flex-wrap gap-2.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="skeleton h-9 w-24 sm:w-28 rounded-full" />
        ))}
      </div>

      {/* Product / Content Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl border border-gray-100 p-4 space-y-3 shadow-2xs"
          >
            <div className="flex justify-between">
              <div className="skeleton h-5 w-14 rounded-md" />
              <div className="skeleton h-5 w-16 rounded-md" />
            </div>
            <div className="skeleton h-36 w-full rounded-2xl" />
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <div className="skeleton h-6 w-20" />
              <div className="skeleton h-8 w-16 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
