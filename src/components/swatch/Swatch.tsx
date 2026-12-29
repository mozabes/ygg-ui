import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
import type { PropsOf } from '../../internal/props';
import styles from './Swatch.module.css';

export type { Hue };

export type SwatchProps = PropsOf<'span', {
  /** The colour. */
  hue: Hue;
}>;

/** A small square of one spectrum hue: a legend key, or a marker beside a name. Decorative. */
export function Swatch({ hue, className, ...rest }: SwatchProps) {
  return <span aria-hidden="true" data-slot="swatch" {...rest} className={cx(styles.swatch, hueClass(hue), className)} />;
}
