import type { ElementType, MouseEvent, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CheckIcon } from '../icon/Icon';
import { Image } from '../image/Image';
import { RoutedLink, isExternalHref } from '../link/LinkProvider';
import { Text } from '../typography/Typography';
import styles from './MediaTile.module.css';

export type MediaTileProps = Omit<
  PropsOf<
    'div',
    {
      /** The picture. Without one, or if it fails to load, the title is set on a plain panel instead. */
      src?: string | null;
      /** Under the picture, at most two lines. Leave it out for a wall of photos, and give `label`. */
      title?: ReactNode;
      /** A quieter line under the title: an author, a year. */
      subtitle?: ReactNode;
      /** Accessible name of a tile with no `title`. */
      label?: string;
      /** Width:height of the picture: `2 / 3` for a book or film poster, `1` for an album, `16 / 9` for a still. */
      ratio?: number;
      /** Corners of the picture. `circle` suits people; give it `ratio={1}`. */
      rounded?: 'small' | 'medium' | 'large' | 'circle';
      /** Something small over the picture's bottom corner: a length, a size, a Badge. */
      badge?: ReactNode;
      /** Makes the tile a link (through the LinkProvider's component). */
      href?: string;
      /** Makes the tile a button. */
      onClick?: (e: MouseEvent<HTMLElement>) => void;
      /** Tick the picture. With `onClick`, `true` or `false` makes it a toggle button, for picking several. */
      selected?: boolean;
    }
  >,
  'children'
>;

/**
 * A picture with a title under it: a book, a film, an album, a photo. Lay them out with
 * `Grid minColumnWidth`. Give it `href` or `onClick` and the picture lifts on hover and focus.
 *
 * Parts, for styling: `media-tile-picture`, `media-tile-badge`, `media-tile-check`.
 */
export function MediaTile({ src, title, subtitle, label, ratio = 2 / 3, rounded = 'medium', badge, href, onClick, selected, className, ...rest }: MediaTileProps) {
  const Tag: ElementType = href !== undefined ? (isExternalHref(href) ? 'a' : RoutedLink) : onClick ? 'button' : 'div';
  const pressable = Tag !== 'div';
  return (
    <Tag
      data-slot="media-tile"
      {...(Tag === 'button' ? { type: 'button', 'aria-pressed': selected } : {})}
      aria-label={pressable ? label : undefined}
      {...rest}
      href={href}
      onClick={onClick}
      data-selected={selected || undefined}
      className={cx(styles.tile, pressable && styles.pressable, className)}
    >
      <span data-slot="media-tile-picture" className={cx(styles.picture, styles[rounded])}>
        {/* With a title right below, the picture adds nothing to what is read out. */}
        <Image src={src ?? undefined} ratio={ratio} width="100%" alt={title === undefined && !pressable ? label : ''} className={styles.image} fallback={<span className={styles.blank} aria-hidden="true">{title ?? label}</span>} />
        {badge !== undefined && <span data-slot="media-tile-badge" className={styles.badge}>{badge}</span>}
        {selected !== undefined && (
          <span data-slot="media-tile-check" className={styles.check} aria-hidden="true">
            {selected && <CheckIcon />}
          </span>
        )}
      </span>
      {(title !== undefined || subtitle !== undefined) && (
        <span className={styles.text}>
          {title !== undefined && <Text as="span" size="small" weight="semibold" tone="strong" lines={2}>{title}</Text>}
          {subtitle !== undefined && subtitle !== null && <Text as="span" size="xSmall" tone="muted" lines={1}>{subtitle}</Text>}
        </span>
      )}
    </Tag>
  );
}
