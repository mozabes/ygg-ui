import { Children, isValidElement, type ElementType, type ReactNode, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import { RoutedLink, isExternalHref } from '../link/LinkProvider';
import styles from './Row.module.css';

export type RowProps = PropsOf<
  'div',
  {
    /** Leading slot: an avatar, a date block, an icon. */
    start?: ReactNode;
    /** Trailing slot: a status tag, a number, a chevron. Keep it non-interactive when the row is a link. */
    end?: ReactNode;
    /**
     * A second column after the body, for supporting detail (where to watch, a location, a snippet).
     * Below about 40rem of screen width it moves under the body instead.
     */
    detail?: ReactNode;
    /** With `detail`: the detail column's share of the free space against the body's 1. Default `1`. */
    detailWidth?: number;
    /** Space between the slots and the body, from the spacing scale. Default `small`. */
    gap?: Spacing;
    /** Vertical alignment of the slots against the body. Default `center`. */
    align?: 'start' | 'center' | 'end' | 'baseline';
    /** A fixed width for the `start` slot, so a column of rows lines up (e.g. `3rem`). */
    startWidth?: string;
    /** Inner padding. Turn off inside a Card body that already pads. Default on. */
    padded?: boolean;
    /** Element to render when the row isn't a link or button, e.g. `li`. */
    as?: ElementType;
    /** Makes the whole row a link (through the LinkProvider's component). */
    href?: string;
    /** With `href`: save the file (optionally under this name) instead of opening it. Always a plain anchor. */
    download?: boolean | string;
    /** On its own card, with the theme's card look. For rows outside a `RowList`, such as a long virtual list. */
    card?: boolean;
    /**
     * Looks like something you can pick up: grab cursor, no text selection. Only the look: your drag
     * library's ref, listeners and transform go on the Row as usual.
     */
    movable?: boolean;
    /** Lifted off the list while it is being dragged. */
    dragging?: boolean;
    /** Makes the whole row a keyboard-reachable button. */
    onClick?: PropsOf<'div'>['onClick'];
  }
>;

/**
 * A leading / body / trailing row: the body takes the free space and is allowed to shrink, so a
 * long title truncates (give it `<Text lines={1}>`) instead of pushing the row wider. Children
 * stack in the body. Pass `href` or `onClick` to make the whole row pressable. A `detail` adds a
 * column after the body (a schedule row: time | matchup | where to watch | result) that drops under
 * the body on a phone.
 */
export function Row({ start, end, detail, detailWidth = 1, gap = 'small', align = 'center', startWidth, padded = true, card = false, movable = false, dragging = false, as, href, download, onClick, children, className, style, onKeyDown, ...rest }: RowProps) {
  const columns = [start !== undefined && (startWidth ?? 'auto'), 'minmax(0, 1fr)', detail !== undefined && `minmax(0, ${detailWidth}fr)`, end !== undefined && 'auto'].filter(Boolean).join(' ');
  const cls = cx(styles.row, detail !== undefined && styles.withDetail, padded && styles.padded, styles[`align${align.charAt(0).toUpperCase()}${align.slice(1)}`], (href !== undefined || onClick) && styles.pressable, card && styles.card, movable && styles.movable, dragging && styles.dragging, className);
  // On a phone a detail column moves under the body: two rows of named areas.
  const hasStart = start !== undefined;
  const hasEnd = end !== undefined;
  const narrow =
    detail === undefined
      ? {}
      : {
          '--ygg-row-columns-narrow': [hasStart && (startWidth ?? 'auto'), 'minmax(0, 1fr)', hasEnd && 'auto'].filter(Boolean).join(' '),
          '--ygg-row-areas-narrow': ['body', 'detail'].map((mid) => `"${[hasStart && 'start', mid, hasEnd && 'end'].filter(Boolean).join(' ')}"`).join(' '),
        };
  const css = { '--ygg-row-columns': columns, '--ygg-row-gap': spacing(gap), ...narrow, ...style } as unknown as CSSProperties;
  const body = (
    <>
      {start !== undefined && <div className={styles.start}>{start}</div>}
      <div className={styles.body}>{children}</div>
      {detail !== undefined && <div className={styles.detail}>{detail}</div>}
      {end !== undefined && <div className={styles.end}>{end}</div>}
    </>
  );

  if (href !== undefined) {
    const saves = download !== undefined && download !== false;
    const A = saves || isExternalHref(href) ? 'a' : RoutedLink;
    return (
      <A
        data-slot="row"
        {...(rest as object)}
        href={href}
        download={saves ? (download === true ? '' : download) : undefined}
        className={cls}
        style={css}
        onClick={onClick as never}
      >
        {body}
      </A>
    );
  }
  const Tag: ElementType = as ?? 'div';
  const pressProps = onClick
    ? {
        role: 'button',
        tabIndex: 0,
        onClick,
        onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
          (onKeyDown as ((e: KeyboardEvent<HTMLElement>) => void) | undefined)?.(e);
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.currentTarget.click();
          }
        },
      }
    : { onKeyDown };
  return (
    <Tag data-slot="row" {...rest} {...pressProps} data-dragging={dragging || undefined} className={cls} style={css}>
      {body}
    </Tag>
  );
}

export type RowListProps = PropsOf<'ul', {
  /** Lines between rows. */
  divided?: boolean;
  /** Each row on its own card, with space between them instead of lines. Takes the theme's card look. */
  cards?: boolean;
}>;

/**
 * A list of Rows with real `<ul>`/`<li>` semantics: no bullets, a hairline between rows, or each on
 * its own card (`cards`). Each child is wrapped in an `<li>`.
 */
export function RowList({ divided = true, cards = false, children, className, ...rest }: RowListProps) {
  return (
    <ul data-slot="row-list" {...rest} className={cx(styles.list, cards ? styles.cards : divided && styles.divided, className)}>
      {Children.toArray(children).map((child, i) => (
        <li key={isValidElement(child) && child.key !== null ? child.key : i} className={styles.item}>
          {child}
        </li>
      ))}
    </ul>
  );
}
