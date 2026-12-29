import { useEffect, useRef } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import styles from './Sheet.module.css';

export type SheetSide = 'start' | 'end' | 'top' | 'bottom';
export type SheetProps = PropsOf<'div', {
  /** Whether it is showing. The page behind stays usable. */
  open: boolean;
  /** Edge it sits against. */
  side?: SheetSide;
  /** Accessible name. */
  label?: string;
}>;

/**
 * Non-modal, edge-anchored panel: unlike Drawer it doesn't block the page. For persistent side
 * content (filters, inspectors). Lives in the top layer as a manual popover.
 */
export function Sheet({ open, side = 'end', label, className, ref, ...rest }: SheetProps) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    if (open && !node.matches(':popover-open')) node.showPopover();
    if (!open && node.matches(':popover-open')) node.hidePopover();
  }, [open]);
  return (
    <div
      role="region"
      aria-label={label}
      data-slot="sheet"
      {...rest}
      ref={mergeRefs(ref, el)}
      popover="manual"
      className={cx(styles.sheet, styles[side], open && styles.open, className)}
    />
  );
}
