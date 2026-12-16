import type { ComponentPropsWithRef, ReactNode } from 'react';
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
    /** Words set in the middle of the line, e.g. "or" between two ways to sign in. */
    children?: ReactNode;
  }
>;

/** Horizontal or vertical separator line, with optional words in the middle ("or"). */
export function Divider({ vertical = false, spacing = 'medium', children, className, ...rest }: DividerProps) {
  if (children !== undefined && !vertical) {
    // An <hr> can't hold text, and a separator's text isn't read out, so this is a plain div.
    return (
      <div {...(rest as ComponentPropsWithRef<'div'>)} data-slot="divider" className={cx(styles.labelled, styles[spacing], className)}>
        {children}
      </div>
    );
  }
  return (
    <hr
      role="separator"
      aria-orientation={vertical ? 'vertical' : undefined}
      {...rest}
      className={cx(styles.divider, vertical && styles.vertical, styles[spacing], className)}
    />
  );
}
