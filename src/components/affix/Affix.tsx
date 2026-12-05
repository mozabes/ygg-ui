import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Affix.module.css';

export type AffixProps = PropsOf<'div', { offsetTop?: number }>;

/** Pins its children to the top of the viewport once the page scrolls past `offsetTop`. */
export function Affix({ offsetTop = 0, className, ...rest }: AffixProps) {
  const [affixed, setAffixed] = useState(false);
  useEffect(() => {
    const onScroll = () => setAffixed(window.scrollY > offsetTop);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offsetTop]);
  return <div {...rest} data-affixed={affixed || undefined} className={cx(styles.affix, affixed && styles.affixed, className)} />;
}
