import { Children, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Avatar.module.css';

/** `xLarge` and `2xLarge` are for the top of a person's page. */
export type AvatarSize = 'small' | 'medium' | 'large' | 'xLarge' | '2xLarge';
export type AvatarShape = 'circle' | 'square';

export type AvatarProps = PropsOf<
  'span',
  {
    /** Photo address. */
    image?: string;
    /** Shown when there's no image, or the image fails to load. Derived from `label` if omitted. */
    initials?: string;
    /** Accessible name, usually the person's name. */
    label?: string;
    size?: AvatarSize;
    /** Round, or a rounded square. */
    shape?: AvatarShape;
    /** Colour of the status dot, any CSS colour. */
    status?: string;
    /** Replaces the initials fallback, e.g. an icon. */
    fallback?: ReactNode;
  }
>;

function initialsFrom(label?: string) {
  if (!label) return '';
  const words = label.trim().split(/\s+/);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}

export function Avatar({
  image,
  initials,
  label,
  size = 'medium',
  shape = 'circle',
  status,
  fallback,
  className,
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const showImage = image && failed !== image;
  return (
    <span data-slot="avatar" {...rest} className={cx(styles.avatar, styles[size === '2xLarge' ? 'xxLarge' : size], styles[shape], className)} role="img" aria-label={label}>
      {showImage ? (
        <img className={styles.image} src={image} alt="" onError={() => setFailed(image)} />
      ) : (
        (fallback ?? (initials || initialsFrom(label)))
      )}
      {status && <span className={styles.status} style={{ backgroundColor: status }} />}
    </span>
  );
}

export type AvatarGroupProps = PropsOf<
  'div',
  {
    /** Show at most this many, then a "+N" avatar. */
    max?: number;
    size?: AvatarSize;
  }
>;

/** Overlapping row of avatars. */
export function AvatarGroup({ max, size = 'medium', children, className, ...rest }: AvatarGroupProps) {
  const items = Children.toArray(children);
  const shown = max !== undefined && items.length > max ? items.slice(0, max) : items;
  const extra = items.length - shown.length;
  return (
    <div role="group" data-slot="avatar-group" {...rest} className={cx(styles.group, className)}>
      {shown}
      {extra > 0 && <Avatar size={size} initials={`+${extra}`} label={`${extra} more`} />}
    </div>
  );
}
