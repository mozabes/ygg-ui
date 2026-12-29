import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './AspectRatio.module.css';

export type AspectRatioProps = PropsOf<'div', {
  /** Width divided by height, e.g. `16 / 9`. */
  ratio?: number;
}>;

/** Constrains children to a fixed width:height ratio (default 16:9). */
export function AspectRatio({ ratio = 16 / 9, className, style, ...rest }: AspectRatioProps) {
  return <div data-slot="aspect-ratio" {...rest} className={cx(styles.box, className)} style={{ aspectRatio: ratio, ...style }} />;
}
