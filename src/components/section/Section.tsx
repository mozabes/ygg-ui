import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
import type { PropsOf } from '../../internal/props';
import { Heading, Text } from '../typography/Typography';
import styles from './Section.module.css';

export type SectionProps = Omit<PropsOf<'section'>, 'title'> & {
  /** The section's `<h2>`. */
  /** Leave it out for an untitled band (with `aria-label`), such as a divided strip of side-by-side lists. */
  title?: ReactNode;
  /** A sentence under the title. */
  lede?: ReactNode;
  /** `large` for a marketing page, `medium` for a long reference page. */
  size?: 'medium' | 'large';
  /** Underline the title in a spectrum hue. */
  hue?: Hue;
  /** Underline the title (in `hue`, or the border colour). */
  rule?: boolean;
  /**
   * A rule across the top of the section, setting it off from what comes before: `true` for the theme's
   * rule (`--ygg-section-divider`), `heavy` for a thick one in the text colour, like a newspaper section
   * (`--ygg-section-divider-heavy`).
   */
  divider?: boolean | 'heavy';
};

/**
 * A titled stretch of a page, with space above it. Give it an `id` to link to it. Optional tokens:
 * `--ygg-section-space` (the space above), `--ygg-section-divider` (the `divider` rule, a border
 * shorthand) and `--ygg-section-divider-space` (between that rule and the title).
 */
export function Section({ title, lede, size = 'large', hue, rule = false, divider = false, children, className, ...rest }: SectionProps) {
  return (
    <section data-slot="section" {...rest} className={cx(styles.section, styles[size], hueClass(hue), divider && styles.divider, divider === 'heavy' && styles.dividerHeavy, className)}>
      {(title || lede) && (
        <div className={cx(styles.head, (rule || hue) && styles.rule)}>
          {title && <Heading level={2} className={styles.title}>{title}</Heading>}
          {lede && <Text size="large" tone="muted" className={styles.lede}>{lede}</Text>}
        </div>
      )}
      {children}
    </section>
  );
}
