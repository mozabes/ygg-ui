import type { MouseEvent, ReactNode, Ref } from 'react';
import { cx } from '../../internal/cx';
import { anchorProps } from '../../internal/anchorProps';
import type { PropsOf } from '../../internal/props';
import { RoutedLink, isExternalHref } from '../link/LinkProvider';
import styles from './Button.module.css';

export type ButtonVariant = 'default' | 'primary' | 'success' | 'neutral' | 'warning' | 'danger' | 'text';
export type ButtonSize = 'small' | 'medium' | 'large';

export type ButtonProps = PropsOf<
  'button',
  {
    /** `primary` for the one main action, `default` and `neutral` for the rest, `danger` to destroy, `text` with no box. */
    variant?: ButtonVariant;
    /** Height and text size; the same heights as inputs. */
    size?: ButtonSize;
    /** Fully rounded ends. */
    pill?: boolean;
    /** Round, for a single icon. Give it an `aria-label`. */
    circle?: boolean;
    /** As wide as it is tall, with a button's usual corners, for a single icon. Give it an `aria-label`. */
    square?: boolean;
    /** Trailing dropdown chevron. */
    caret?: boolean;
    /** Show a spinner in place of the label and block clicks. The width stays the same. */
    loading?: boolean;
    /**
     * Render as a link. Routes use the LinkProvider's router link; absolute URLs and `target` links
     * are plain anchors. `ref` and native props (`aria-current`, `id`, `data-*`) carry over to the link,
     * and assistive tech sees a link, not a button.
     */
    href?: string;
    /** With `href`: where to open it, e.g. `_blank`. */
    target?: string;
    /** With `href`: defaults to `noopener noreferrer` when `target` is `_blank`. */
    rel?: string;
    /** With `href`: save the file (optionally under this name) instead of opening it. Always a plain anchor. */
    download?: boolean | string;
    /** Before the label, usually an icon. */
    prefix?: ReactNode;
    /** After the label. */
    suffix?: ReactNode;
    /** Stretch to the container's width. */
    block?: boolean;
    /** Dashed see-through outline, for "add another" actions. Overrides the variant's paint. */
    dashed?: boolean;
  }
>;

// Each variant maps to a tier class plus, for the filled tier, a role class that supplies
// the fill/label custom properties. `styles.filled` carries the shared painting rules so the
// four semantic roles don't each repeat them.
const variantStyles: Record<ButtonVariant, string> = {
  default: styles.default,
  primary: cx(styles.filled, styles.primary),
  success: cx(styles.filled, styles.success),
  neutral: styles.neutral,
  warning: cx(styles.filled, styles.warning),
  danger: cx(styles.filled, styles.danger),
  text: styles.text,
};

const sizeStyles: Record<ButtonSize, string> = {
  small: styles.small,
  medium: styles.medium,
  large: styles.large,
};

const iconSizeStyles: Record<ButtonSize, string> = {
  small: styles.iconSmall,
  medium: styles.iconMedium,
  large: styles.iconLarge,
};

/** Button in filled, outline or ghost variants, with icons, loading state and `href` to act as a link. */
export function Button({
  variant = 'default',
  size = 'medium',
  pill = false,
  circle = false,
  square = false,
  caret = false,
  loading = false,
  disabled = false,
  block = false,
  dashed = false,
  href,
  target,
  rel,
  download,
  type = 'button',
  prefix,
  suffix,
  children,
  className,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const handleClick = (event: MouseEvent<HTMLButtonElement & HTMLAnchorElement>) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  const interior = (
    <>
      {prefix && <span className={cx(styles.prefix, loading && styles.loadingHidden)}>{prefix}</span>}
      <span className={cx(styles.label, loading && styles.loadingHidden)}>{children}</span>
      {suffix && <span className={cx(styles.suffix, loading && styles.loadingHidden)}>{suffix}</span>}
      {caret && (
        <span className={cx(styles.caret, loading && styles.loadingHidden)}>
          <svg viewBox="0 0 24 24" className={styles.caretSvg} aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      )}
      {loading && (
        <span className={styles.spinner}>
          <span className={styles.spinnerIcon} />
        </span>
      )}
    </>
  );

  const cls = cx(
    styles.button,
    sizeStyles[size],
    variantStyles[variant],
    pill && styles.pill,
    circle && styles.circle,
    square && styles.square,
    (circle || square) && iconSizeStyles[size],
    isDisabled && !loading && styles.disabled,
    loading && styles.loading,
    block && styles.block,
    dashed && styles.dashed,
    className,
  );

  if (href) {
    // Routes go through the app's router (LinkProvider); absolute URLs and new-tab links stay plain anchors.
    const saves = download !== undefined && download !== false;
    const A = isDisabled || target || saves || isExternalHref(href) ? 'a' : RoutedLink;
    // A disabled link has no href, so a middle click or the context menu can't open it either.
    return (
      <A
        data-slot="button"
        {...anchorProps(rest)}
        ref={ref as unknown as Ref<HTMLAnchorElement>}
        className={cls}
        href={(isDisabled ? undefined : href) as string}
        role={isDisabled ? 'link' : rest.role}
        target={target}
        download={saves ? (download === true ? '' : download) : undefined}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        onClick={handleClick}
      >
        {interior}
      </A>
    );
  }

  return (
    <button
      data-slot="button"
      {...rest}
      ref={ref}
      className={cls}
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      {interior}
    </button>
  );
}
