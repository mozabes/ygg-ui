import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
import type { PropsOf } from '../../internal/props';
import styles from './FeatureCard.module.css';

export type FeatureCardProps = PropsOf<
  'div',
  {
    /** A small label above the title: a number ("01"), a tag, an icon. */
    label?: ReactNode;
    /** The heading. */
    title: ReactNode;
    /** Heading level of the title. Default 3. */
    headingLevel?: 2 | 3 | 4;
    /** Set the label (usually an icon) on a solid tile of this hue. */
    hue?: Hue;
  }
>;

/** A titled card for a feature grid: small label, title, a paragraph. */
export function FeatureCard({ label, title, headingLevel = 3, hue, children, className, ...rest }: FeatureCardProps) {
  const H = `h${headingLevel}` as 'h3';
  return (
    <div data-slot="feature-card" {...rest} className={cx(styles.card, hue && styles.hued, hueClass(hue), className)}>
      {label && <span className={cx(styles.label, hue && styles.tile)}>{label}</span>}
      <H className={styles.title}>{title}</H>
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}

export type StatCardProps = PropsOf<'div', {
  /** What the figure is. */
  label: ReactNode;
  /** The figure. */
  value: ReactNode;
}>;

/** A card whose point is one big number, with a label and a line of context. */
export function StatCard({ label, value, children, className, ...rest }: StatCardProps) {
  return (
    <div data-slot="stat-card" {...rest} className={cx(styles.card, className)}>
      <span className={styles.label}>{label}</span>
      <div className={styles.value}>{value}</div>
      {children && <div className={styles.body}>{children}</div>}
    </div>
  );
}
