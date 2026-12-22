import { useEffect, useRef, type ReactNode } from 'react';
import { useLatest } from '../../internal/useLatest';

export interface InfiniteScrollProps {
  /** Fetch the next items and add them to `children`. */
  onLoadMore: () => void;
  /** `false` once everything is loaded, which stops the asking. */
  hasMore?: boolean;
  /** A fetch is under way: nothing more is asked for, and `loader` shows. */
  loading?: boolean;
  /** How far before the end to start loading. */
  rootMargin?: string;
  /** Shown after the items while loading. */
  loader?: ReactNode;
  /** The items so far. */
  children?: ReactNode;
}

/** Renders a sentinel after `children` and calls `onLoadMore` when it nears the viewport. */
export function InfiniteScroll({ onLoadMore, hasMore = true, loading = false, rootMargin = '200px', loader, children }: InfiniteScrollProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const load = useLatest(onLoadMore);
  useEffect(() => {
    if (!hasMore || loading || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && load.current(), { rootMargin });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [hasMore, loading, rootMargin, load]);
  return (
    <>
      {children}
      {loading && loader}
      {hasMore && <div ref={sentinel} aria-hidden="true" />}
    </>
  );
}
