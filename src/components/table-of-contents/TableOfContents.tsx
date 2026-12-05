import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './TableOfContents.module.css';

export interface TocItem {
  id: string;
  label: string;
  level?: number;
}

export type TableOfContentsProps = PropsOf<'nav', { items: TocItem[] }>;

/** Anchor nav that highlights the section currently in view. */
export function TableOfContents({ items, className, ...rest }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | undefined>(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActiveId(hit.target.id);
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Table of contents" {...rest} className={cx(styles.nav, className)}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} style={{ paddingInlineStart: `${((item.level ?? 1) - 1) * 0.75}rem` }}>
            <a
              href={`#${item.id}`}
              className={cx(styles.link, activeId === item.id && styles.active)}
              aria-current={activeId === item.id ? 'location' : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
