import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { getItems, useRovingFocus } from '../../internal/roving';
import styles from './Toolbar.module.css';

export type ToolbarProps = PropsOf<
  'div',
  {
    /** Which arrow keys move: Left/Right, or Up/Down. */
    orientation?: 'horizontal' | 'vertical';
  }
>;

const CONTROLS = 'button, [role="button"], input, select, a[href]';

/** In a text field the arrows move the caret, until it is at the end it would leave by. */
function movesCaret(e: KeyboardEvent<HTMLElement>) {
  const field = e.target;
  if (!(field instanceof HTMLInputElement) || field.selectionStart === null) return false;
  if (e.key === 'ArrowLeft') return field.selectionStart > 0 || field.selectionEnd !== 0;
  if (e.key === 'ArrowRight') return field.selectionEnd !== field.value.length || field.selectionStart !== field.value.length;
  return e.key === 'Home' || e.key === 'End';
}

/**
 * Groups controls (buttons, toggles, selects) so the whole bar is one Tab stop and arrow keys move
 * within it. Tab comes back to the control you left. Give it an `aria-label`.
 */
export function Toolbar({ orientation = 'horizontal', className, onKeyDown, onFocus, ref, ...rest }: ToolbarProps) {
  const bar = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement>(null);
  const roving = useRovingFocus({
    itemSelector: CONTROLS,
    orientation,
    rovingTabIndex: true,
  });
  // One Tab stop, whatever the controls were given: the last one used, or the first.
  useLayoutEffect(() => {
    const items = bar.current ? getItems(bar.current, CONTROLS) : [];
    const stop = items.find((el) => el === last.current) ?? items[0];
    for (const el of items) el.tabIndex = el === stop ? 0 : -1;
  });
  return (
    <div
      role="toolbar"
      data-slot="toolbar"
      aria-orientation={orientation}
      {...rest}
      className={cx(styles.toolbar, styles[orientation], className)}
      ref={mergeRefs(ref, bar)}
      onFocus={(e) => {
        onFocus?.(e);
        const items = getItems(e.currentTarget, CONTROLS);
        const now = items.find((el) => el === e.target);
        if (!now) return;
        last.current = now;
        for (const el of items) el.tabIndex = el === now ? 0 : -1;
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && !movesCaret(e)) roving(e);
      }}
    />
  );
}

/** A thin rule between groups of toolbar controls. */
export function ToolbarSeparator({ className, ...rest }: PropsOf<'div'>) {
  return <div role="separator" data-slot="toolbar-separator" {...rest} className={cx(styles.separator, className)} />;
}
