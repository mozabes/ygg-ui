import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './WindowFrame.module.css';

export type WindowFrameProps = Omit<PropsOf<'div'>, 'title'> & {
  /** Text in the title bar. */
  title?: ReactNode;
};

/**
 * A mock app window around a demo or a screenshot. It paints the page background and text colour
 * from its own tokens, so a theme class or token overrides on it restyle everything inside.
 */
export function WindowFrame({ title, children, className, ...rest }: WindowFrameProps) {
  return (
    <div data-slot="window-frame" {...rest} className={cx(styles.window, className)}>
      <div data-slot="window-frame-bar" className={styles.bar}>
        <span className={styles.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {title && <span className={styles.title}>{title}</span>}
      </div>
      {children}
    </div>
  );
}
