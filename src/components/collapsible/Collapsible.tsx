import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Collapsible.module.css';

export type CollapsibleProps = PropsOf<'div', {
  /** Whether the content is showing. Closed content cannot be focused. */
  open: boolean;
}>;

/** Expand/collapse container, animated via CSS grid rows (no height measurement). */
export function Collapsible({ open, children, className, ...rest }: CollapsibleProps) {
  return (
    <div data-slot="collapsible" {...rest} className={cx(styles.collapsible, open && styles.open, className)} inert={!open} aria-hidden={!open}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
