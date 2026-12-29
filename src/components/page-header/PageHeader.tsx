import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon } from '../icon/Icon';
import { RoutedLink } from '../link/LinkProvider';
import { Heading, type HeadingProps } from '../typography/Typography';
import styles from './PageHeader.module.css';

export interface PageHeaderBack {
  label: ReactNode;
  /** A link (through the LinkProvider's component). Without one it's a button. */
  href?: string;
  onClick?: () => void;
}

export type PageHeaderProps = PropsOf<
  'header',
  {
    /** The page's heading. */
    title: ReactNode;
    /** A line under the title: a date, a count, a status. */
    subtitle?: ReactNode;
    /** A "‹ Back" link above the title. */
    back?: PageHeaderBack;
    /** Buttons at the end of the title row. They wrap under the title on narrow screens. */
    actions?: ReactNode;
    /** Something above the title, e.g. a Breadcrumb (use instead of `back`). */
    eyebrow?: ReactNode;
    /** Heading level. Default 1. */
    level?: HeadingProps['level'];
    /** Heading size, if it should differ from the level's default. */
    size?: HeadingProps['size'];
  }
>;

/** The top of a screen: optional back link, title, subtitle and actions. */
export function PageHeader({ title, subtitle, back, actions, eyebrow, level = 1, size, className, ...rest }: PageHeaderProps) {
  const backBody = (
    <>
      <ChevronLeftIcon className={styles.backIcon} />
      {back?.label}
    </>
  );
  return (
    <header data-slot="page-header" {...rest} className={cx(styles.header, className)}>
      {back &&
        (back.href !== undefined ? (
          <RoutedLink href={back.href} className={styles.back} onClick={back.onClick}>
            {backBody}
          </RoutedLink>
        ) : (
          <button type="button" className={styles.back} onClick={back.onClick}>
            {backBody}
          </button>
        ))}
      {eyebrow !== undefined && <div className={styles.eyebrow}>{eyebrow}</div>}
      <div className={styles.row}>
        <div className={styles.titles}>
          <Heading level={level} size={size} className={styles.title}>
            {title}
          </Heading>
          {subtitle !== undefined && <div className={styles.subtitle}>{subtitle}</div>}
        </div>
        {actions !== undefined && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  );
}
