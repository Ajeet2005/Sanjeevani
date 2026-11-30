/*
 * LoadingSpinner.jsx — Suspense fallback for route loading
 * Renders PageSkeletonLoader so all inner lazy routes present a clean shimmer skeleton.
 */
import PageSkeletonLoader from './PageSkeletonLoader.jsx';

export default function LoadingSpinner() {
  return <PageSkeletonLoader />;
}
