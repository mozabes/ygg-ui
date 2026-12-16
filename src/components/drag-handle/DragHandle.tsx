import { cx } from '../../internal/cx';
import { GripIcon } from '../../internal/icons';
import type { PropsOf } from '../../internal/props';
import styles from './DragHandle.module.css';

export type DragHandleProps = PropsOf<
  'button',
  {
    /** What it moves, read out, e.g. `Move Dune`. */
    label?: string;
  }
>;

/**
 * The grip you pick something up by. Only the look: spread your drag library's listeners, attributes
 * and ref on it, or put those on the whole `Row` (`movable`) and use no handle.
 */
export function DragHandle({ label = 'Move', className, type = 'button', ...rest }: DragHandleProps) {
  return (
    <button data-slot="drag-handle" aria-label={label} {...rest} type={type} className={cx(styles.handle, className)}>
      <GripIcon />
    </button>
  );
}
