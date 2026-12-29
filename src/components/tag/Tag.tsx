import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import touch from '../../internal/touch.module.css';
import styles from './Tag.module.css';

export type TagVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export type TagProps = PropsOf<
  'span',
  {
    /** Colour, by meaning. */
    variant?: TagVariant;
    /** Fully rounded ends. */
    pill?: boolean;
    /** Show a remove button. */
    removable?: boolean;
    /** Fires when it is pressed. Take the tag out of your list here. */
    onRemove?: () => void;
    /** Accessible name of the remove button. */
    removeLabel?: string;
  }
>;

export function Tag({
  variant = 'primary',
  pill = false,
  removable = false,
  onRemove,
  removeLabel = 'Remove',
  children,
  className,
  ...rest
}: TagProps) {
  return (
    <span data-slot="tag" {...rest} className={cx(styles.tag, styles[variant], pill && styles.pill, className)}>
      {children}
      {removable && (
        <button type="button" className={cx(styles.remove, touch.target)} onClick={onRemove} aria-label={removeLabel}>
          <svg viewBox="0 0 24 24" className={styles.removeIcon} aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </span>
  );
}
