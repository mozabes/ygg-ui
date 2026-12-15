import type { CSSProperties, ElementType, KeyboardEvent, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import { RoutedLink, isExternalHref } from '../link/LinkProvider';
import styles from './Card.module.css';

export type CardProps = PropsOf<
  'div',
  {
    /** Top row, above the body. */
    header?: ReactNode;
    /** Bottom row, under the body. */
    footer?: ReactNode;
    /** Full-bleed media above the header. */
    image?: ReactNode;
    /** Lift on hover; use for clickable cards. With an `onClick` it also becomes a keyboard-reachable button. */
    interactive?: boolean;
    /** Makes the whole card a link (through the LinkProvider's component). Put no other controls inside it. */
    href?: string;
    /**
     * `solid` fills the card with `hue` under dark text; `accent` adds a thick top edge in `hue`;
     * `dashed` is a placeholder or drop area; `ghost` has no chrome until `selected`.
     */
    variant?: 'default' | 'solid' | 'accent' | 'dashed' | 'ghost';
    /** Category colour used by the `solid` and `accent` variants. */
    hue?: Hue;
    /**
     * Lay the body out as a column filling the card, so a child can grow or sit in the middle of the
     * spare height. For cards that share a row's height.
     */
    fill?: boolean;
    /** Space between the body's children (laid out as a column), from the spacing scale. */
    gap?: Spacing;
    /** Inner padding on the header, body and footer. Turn off for a card that is only a frame or a link. */
    padded?: boolean;
    /** Outline the card, to show it is the current one. */
    selected?: boolean;
  }
>;

/**
 * Bordered panel for grouping content, with optional header, footer and image.
 *
 * Parts, for styling: `card-image`, `card-header`, `card-body`, `card-footer`.
 */
export function Card({ header, footer, image, interactive = false, variant = 'default', hue, selected = false, fill = false, gap, padded = true, href, children, className, style, onClick, onKeyDown, ...rest }: CardProps) {
  const pressable = href === undefined && interactive && onClick !== undefined;
  const Tag: ElementType = href === undefined ? 'div' : isExternalHref(href) ? 'a' : RoutedLink;
  return (
    <Tag
      data-slot="card"
      {...rest}
      href={href}
      {...(pressable ? { role: 'button', tabIndex: 0 } : {})}
      onClick={onClick}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(e);
        // Enter and Space activate it, like a button (ignored when a control inside has the focus).
        if (pressable && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          (e.currentTarget as HTMLDivElement).click();
        }
      }}
      data-selected={selected || undefined}
      style={gap ? { ...style, '--ygg-card-gap': spacing(gap) } as CSSProperties : style}
      className={cx(styles.card, variant !== 'default' && styles[variant], hueClass(hue), fill && styles.fill, gap && styles.gap, !padded && styles.unpadded, interactive && styles.interactive, href !== undefined && styles.link, className)}>
      {image && <div data-slot="card-image" className={styles.image}>{image}</div>}
      {header && <div data-slot="card-header" className={styles.header}>{header}</div>}
      <div data-slot="card-body" className={styles.body}>{children}</div>
      {footer && <div data-slot="card-footer" className={styles.footer}>{footer}</div>}
    </Tag>
  );
}
