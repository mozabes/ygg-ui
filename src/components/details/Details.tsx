import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Details.module.css';

export type DetailsProps = PropsOf<
  'details',
  {
    /** The line you click to open it. */
    summary: ReactNode;
    /** Whether it is open (controlled). Use with `onOpenChange`. */
    open?: boolean;
    /** Start open, uncontrolled. */
    defaultOpen?: boolean;
    /** Fires when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
  }
>;

/** A native `<details>`. Several with the same `name` act as an exclusive accordion. */
export function Details({
  summary,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  className,
  onToggle,
  ...rest
}: DetailsProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  return (
    <details
      data-slot="details"
      {...rest}
      className={cx(styles.details, disabled && styles.disabled, className)}
      open={open}
      onToggle={(e) => {
        setOpen(e.currentTarget.open);
        onToggle?.(e);
      }}
    >
      <summary
        className={styles.summary}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={disabled ? (e) => e.preventDefault() : undefined}
      >
        <svg viewBox="0 0 24 24" className={styles.caret} aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
        {summary}
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
