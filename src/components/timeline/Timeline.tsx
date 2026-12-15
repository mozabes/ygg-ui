import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Timeline.module.css';

export interface TimelineItem {
  title: ReactNode;
  description?: ReactNode;
  /** Shown beside the title, e.g. a date. */
  time?: ReactNode;
  /** Replaces the dot. */
  icon?: ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
}

export type TimelineProps = PropsOf<
  'ol',
  {
    /** The events, in the order shown. */
    items: TimelineItem[];
  }
>;

/** A vertical sequence of events. */
export function Timeline({ items, className, ...rest }: TimelineProps) {
  return (
    <ol data-slot="timeline" {...rest} className={cx(styles.timeline, className)}>
      {items.map((item, i) => (
        <li key={i} data-slot="timeline-item" className={cx(styles.item, styles[item.variant ?? 'neutral'])}>
          <span className={cx(styles.marker, item.icon !== undefined && styles.iconMarker)} aria-hidden="true">
            {item.icon}
          </span>
          <div className={styles.body}>
            <div className={styles.head}>
              <span className={styles.title}>{item.title}</span>
              {item.time && <span className={styles.time}>{item.time}</span>}
            </div>
            {item.description && <div className={styles.description}>{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
