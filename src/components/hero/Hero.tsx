import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Eyebrow } from '../eyebrow/Eyebrow';
import styles from './Hero.module.css';

export type HeroProps = PropsOf<
  'section',
  {
    /** The page's `<h1>`. */
    title: ReactNode;
    /** The sentence under the title. */
    lede?: ReactNode;
    /** Small label above the title. */
    eyebrow?: ReactNode;
    /** Buttons / links under the lede. */
    actions?: ReactNode;
    /** Extra content between the lede and the actions (an install command, a demo). */
    children?: ReactNode;
    align?: 'start' | 'center';
  }
>;

/** A page opener: eyebrow, big title, lede, actions. */
export function Hero({ title, lede, eyebrow, actions, align = 'start', children, className, ...rest }: HeroProps) {
  return (
    <section {...rest} className={cx(styles.hero, align === 'center' && styles.center, className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className={styles.title}>{title}</h1>
      {lede && <p className={styles.lede}>{lede}</p>}
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}
