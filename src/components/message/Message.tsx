import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { useScrolls } from '../../internal/useScrolls';
import styles from './Message.module.css';

export type MessageProps = PropsOf<
  'div',
  {
    /** Whose side it is on: `me` at the end in the accent colour, `them` at the start. */
    from?: 'me' | 'them';
    /** Who wrote it. */
    author?: ReactNode;
    /** When, or whether it was sent. */
    meta?: ReactNode;
    /** Beside the bubble, usually an `Avatar`. */
    avatar?: ReactNode;
    /** Another from the same person straight after: no name or picture, and closer to the last. */
    continued?: boolean;
    /** Under the bubble: a Button to retry, reactions. */
    actions?: ReactNode;
  }
>;

/**
 * One message in a conversation. Put them in a `MessageList`. For a notice use `Alert` or `Callout`.
 *
 * Parts (`data-slot`): `message`, `message-bubble`, `message-meta`, `message-actions`.
 */
export function Message({ from = 'them', author, meta, avatar, continued = false, actions, children, className, ...rest }: MessageProps) {
  return (
    <div data-slot="message" {...rest} data-from={from} className={cx(styles.message, styles[from], continued && styles.continued, className)}>
      {avatar !== undefined && <div className={styles.avatar}>{!continued && avatar}</div>}
      <div className={styles.body}>
        {!continued && (author || meta) && (
          <div data-slot="message-meta" className={styles.meta}>
            {author && <span className={styles.author}>{author}</span>}
            {meta && <span>{meta}</span>}
          </div>
        )}
        <div data-slot="message-bubble" className={styles.bubble}>{children}</div>
        {actions && <div data-slot="message-actions" className={styles.actions}>{actions}</div>}
      </div>
    </div>
  );
}

export type MessageListProps = PropsOf<
  'div',
  {
    /** Height past which it scrolls, any CSS length. Leave it out to fill a flex parent. */
    height?: string;
    /** Names the conversation. */
    'aria-label': string;
  }
>;

/**
 * A conversation, newest at the bottom. It opens at the bottom and stays there as messages arrive,
 * unless you have scrolled up to read. New messages are read out.
 */
export function MessageList({ height, children, className, style, ref, onScroll, ...rest }: MessageListProps) {
  const own = useRef<HTMLDivElement>(null);
  const [box, scrolls] = useScrolls<HTMLDivElement>();
  const atEnd = useRef(true);
  /** Where it was last scrolled to. */
  const last = useRef(0);
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = own.current;
    if (!el || !inner.current) return;
    const settle = () => {
      if (atEnd.current) el.scrollTop = el.scrollHeight;
      last.current = el.scrollTop;
    };
    settle();
    // A picture that loads, or a reply that is still being written, makes it taller too.
    const observer = new ResizeObserver(settle);
    observer.observe(inner.current);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      data-slot="message-list"
      role="log"
      tabIndex={scrolls ? 0 : undefined}
      {...rest}
      ref={mergeRefs(ref, box, own)}
      className={cx(styles.list, className)}
      style={{ height, ...style }}
      onScroll={(e) => {
        const el = e.currentTarget;
        // Scroll events come late, so the end may have moved on since. Only going up means someone is reading.
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 24) atEnd.current = true;
        else if (el.scrollTop < last.current) atEnd.current = false;
        last.current = el.scrollTop;
        onScroll?.(e);
      }}
    >
      <div ref={inner} className={styles.inner}>{children}</div>
    </div>
  );
}
