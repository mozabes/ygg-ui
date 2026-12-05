import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useRovingFocus } from '../../internal/roving';
import styles from './Toolbar.module.css';

export type ToolbarProps = PropsOf<'div', { orientation?: 'horizontal' | 'vertical' }>;

/**
 * Groups controls (buttons, toggles, selects) so the whole bar is one Tab stop and arrow keys move
 * within it. Give the first control `tabIndex={0}` and the rest `-1`, or let the first
 * arrow press sort it out.
 */
export function Toolbar({ orientation = 'horizontal', className, onKeyDown, ...rest }: ToolbarProps) {
  const roving = useRovingFocus({
    itemSelector: 'button, [role="button"], input, select, a[href]',
    orientation,
    rovingTabIndex: true,
  });
  return (
    <div
      role="toolbar"
      aria-orientation={orientation}
      {...rest}
      className={cx(styles.toolbar, styles[orientation], className)}
      onKeyDown={(e) => {
        roving(e);
        onKeyDown?.(e);
      }}
    />
  );
}

/** A thin rule between groups of toolbar controls. */
export function ToolbarSeparator({ className, ...rest }: PropsOf<'div'>) {
  return <div role="separator" {...rest} className={cx(styles.separator, className)} />;
}
