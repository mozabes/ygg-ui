import { useEffect, useRef, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import styles from './Affix.module.css';

export type AffixProps = PropsOf<
  'div',
  {
    /** Scroll distance, px, after which it pins. */
    offsetTop?: number;
  }
>;

/** Pins its children to the top of the viewport once the page scrolls past `offsetTop`. */
export function Affix({ offsetTop = 0, className, ref, ...rest }: AffixProps) {
  const element = useRef<HTMLDivElement>(null);
  // The height it had in the page. A spacer keeps that room while it is pinned, so nothing jumps up.
  const [room, setRoom] = useState<number | null>(null);
  useEffect(() => {
    const onScroll = () => setRoom((now) => (window.scrollY > offsetTop ? (now ?? element.current?.offsetHeight ?? 0) : null));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offsetTop]);
  const affixed = room !== null;
  return (
    <>
      {affixed && <div aria-hidden="true" style={{ height: room }} />}
      <div key="affix" data-slot="affix" {...rest} ref={mergeRefs(ref, element)} data-affixed={affixed || undefined} className={cx(styles.affix, affixed && styles.affixed, className)} />
    </>
  );
}
