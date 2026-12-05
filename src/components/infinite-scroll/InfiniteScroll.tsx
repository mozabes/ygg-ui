import { useEffect, useRef, type ReactNode } from 'react';

export interface InfiniteScrollProps {
  onLoadMore: () => void;
  hasMore?: boolean;
  loading?: boolean;
  /** How far before the end to start loading. */
  rootMargin?: string;
  /** Shown after the items while loading. */
  loader?: ReactNode;
  children?: ReactNode;
}

/** Renders a sentinel after `children` and calls `onLoadMore` when it nears the viewport. */
export function InfiniteScroll({ onLoadMore, hasMore = true, loading = false, rootMargin = '200px', loader, children }: InfiniteScrollProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const load = useRef(onLoadMore);
  load.current = onLoadMore;
  useEffect(() => {
    if (!hasMore || loading || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && load.current(), { rootMargin });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [hasMore, loading, rootMargin]);
  return (
    <>
      {children}
      {loading && loader}
      {hasMore && <div ref={sentinel} aria-hidden="true" />}
    </>
  );
}
