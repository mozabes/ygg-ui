import styles from './hue.module.css';

/** The five spectrum hues, for telling categories apart. For status use `variant` / `tone`. */
export type Hue = 'coral' | 'amber' | 'mint' | 'sky' | 'violet';

export const HUES: Hue[] = ['coral', 'amber', 'mint', 'sky', 'violet'];

/** Sets `--ygg-hue` (follows the theme) and `--ygg-hue-solid` (bright in every theme) on an element. */
export const hueClass = (hue: Hue | undefined) => (hue ? styles[hue] : undefined);
