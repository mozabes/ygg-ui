import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './TableOfContents.module.css';

export interface TocItem {
  /** The `id` of the heading or section it points to. */
  id: string;
  label: string;
  /** Indent: 1 (default), 2, 3… */
  level?: number;
}

export type TableOfContentsProps = PropsOf<
  'nav',
  {
    /** The page's headings, in page order. */
    items: TocItem[];
  }
>;

/** How far down the viewport a heading has to reach before its section counts as the current one. */
const LINE = 0.3;

/**
 * Anchor nav that highlights the section currently in view.
 *
 * Parts, for styling: `table-of-contents-list`, `table-of-contents-link`.
 */
export function TableOfContents({ items, className, ...rest }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string | undefined>(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;
    // The observed area is everything above the line, however far up, so it reports each crossing,
    // even in one long jump. The current section is the last heading that has crossed.
    // Trust what it reports rather than measuring here: a report can arrive after the page has moved
    // on, and if the page then moves back, no further report comes to correct the measurement.
    const passed = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) passed.add(e.target);
          else passed.delete(e.target);
        }
        setActiveId((els.filter((el) => passed.has(el)).pop() ?? els[0]).id);
      },
      // Naming the root makes the margin count inside an iframe too.
      { root: document, rootMargin: `1000000px 0px -${(1 - LINE) * 100}% 0px` },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Table of contents" data-slot="table-of-contents" {...rest} className={cx(styles.nav, className)}>
      <ul data-slot="table-of-contents-list" className={styles.list}>
        {items.map((item) => (
          <li key={item.id} style={{ paddingInlineStart: `${((item.level ?? 1) - 1) * 0.75}rem` }}>
            <a
              href={`#${item.id}`}
              data-slot="table-of-contents-link"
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
