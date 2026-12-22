import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './Bleed.module.css';

export type BleedProps = PropsOf<
  'div',
  {
    /** How far past each side: the padding it is in, from the spacing scale, or `gutter` for a `Container`'s. */
    inline?: Spacing | 'gutter';
    /** How far past the top and bottom. */
    block?: Spacing;
    /** Element to render. */
    as?: ElementType;
  }
>;

const back = (length: string) => (length === '0' ? undefined : `calc(-1 * ${length})`);

/**
 * Reaches out through the padding around it: a photo to the edge of a card, a strip to the edge of
 * the screen. Say the padding it is in, so it lands on the edge and no further.
 */
export function Bleed({ inline = 'gutter', block = 'none', as: Tag = 'div', className, style, ...rest }: BleedProps) {
  const side = inline === 'gutter' ? 'var(--ygg-container-gutter, var(--ygg-spacing-medium))' : spacing(inline);
  return <Tag data-slot="bleed" {...rest} className={cx(styles.bleed, className)} style={{ marginInline: back(side), marginBlock: back(spacing(block)), ...style }} />;
}
