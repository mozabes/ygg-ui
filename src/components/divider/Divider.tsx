import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Divider.module.css';

export type DividerSpacing = 'none' | 'small' | 'medium' | 'large';

export type DividerProps = PropsOf<
  'hr',
  {
    /** Stand it up between items in a row. */
    vertical?: boolean;
    /** Space on each side of the line. */
    spacing?: DividerSpacing;
  }
>;

/** Horizontal or vertical separator line. */
export function Divider({ vertical = false, spacing = 'medium', className, ...rest }: DividerProps) {
  return (
    <hr
      role="separator"
      aria-orientation={vertical ? 'vertical' : undefined}
      {...rest}
      className={cx(styles.divider, vertical && styles.vertical, styles[spacing], className)}
    />
  );
}
