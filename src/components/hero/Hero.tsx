import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Container, type ContainerSize } from '../container/Container';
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
    /** Text at the start, or centred. */
    align?: 'start' | 'center';
    /** `small` inside a panel, `compact` for an inner page, `display` for a landing page's oversized title. */
    size?: 'small' | 'compact' | 'default' | 'display';
    /** Something above the title that isn't a text label, e.g. a coloured rule or a logo. */
    marker?: ReactNode;
    /** Decoration anchored to the bottom end; on a narrow screen it moves below the text. */
    art?: ReactNode;
    /** Keep `art` at the section's edge and align the text to a `Container` (`true` is `large`). */
    contained?: boolean | ContainerSize;
  }
>;

/** A page opener: eyebrow, big title, lede, actions. */
export function Hero({ title, lede, eyebrow, actions, align = 'start', size = 'default', marker, art, contained = false, children, className, ...rest }: HeroProps) {
  const text = (
    <div className={cx(styles.hero, align === 'center' && styles.center, size !== 'default' && styles[size])}>
      {marker}
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className={styles.title}>{title}</h1>
      {lede && <p className={styles.lede}>{lede}</p>}
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
  return (
    <section data-slot="hero" {...rest} className={cx(styles.frame, Boolean(art) && styles.withArt, className)}>
      {art && <div className={styles.art}>{art}</div>}
      {contained ? (
        <Container size={contained === true ? 'large' : contained} className={styles.inner}>
          {text}
        </Container>
      ) : (
        <div className={styles.inner}>{text}</div>
      )}
    </section>
  );
}
