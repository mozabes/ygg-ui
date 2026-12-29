import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useLinkComponent } from './LinkProvider';
import styles from './Link.module.css';

export type LinkVariant = 'default' | 'muted';
export type LinkProps = PropsOf<'a', {
  /** `muted` has the quieter text colour. */
  variant?: LinkVariant;
  /** Open in a new tab, with an icon that says so. */
  external?: boolean;
}>;

/**
 * An `<a>`. External links (or target=_blank) get rel=noopener and an icon. Internal links render
 * through the LinkProvider's component, so they use the app's router. Optional tokens:
 * `--ygg-link-color` (default the accent text; `currentColor` takes the surrounding text's) and
 * `--ygg-link-hover-color` (default the strong text).
 */
export function Link({ variant = 'default', external = false, target, rel, children, className, ...rest }: LinkProps) {
  const isExternal = external || target === '_blank';
  const Routed = useLinkComponent();
  const A = isExternal || rest.href === undefined ? 'a' : Routed;
  return (
    // Not created here: it is the app's own link component, the same one on every render.
    // oxlint-disable-next-line react/static-components
    <A
      href={rest.href as string}
      data-slot="link"
      {...rest}
      target={target ?? (isExternal ? '_blank' : undefined)}
      rel={rel ?? (isExternal ? 'noopener noreferrer' : undefined)}
      className={cx(styles.link, variant === 'muted' && styles.muted, className)}
    >
      {children}
      {isExternal && (
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      )}
    </A>
  );
}
