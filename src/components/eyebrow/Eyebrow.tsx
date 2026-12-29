import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Eyebrow.module.css';

export type EyebrowProps = PropsOf<'p', {
  /** A small dot before the text. */
  marker?: boolean;
}>;

/** The small uppercase label above a heading ("Roadmap", "Why"). */
export function Eyebrow({ marker = true, children, className, ...rest }: EyebrowProps) {
  return (
    <p data-slot="eyebrow" {...rest} className={cx(styles.eyebrow, className)}>
      {marker && <i className={styles.marker} aria-hidden="true" />}
      {children}
    </p>
  );
}
