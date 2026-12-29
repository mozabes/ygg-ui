import { createContext, useContext, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon, ChevronRightIcon } from '../../internal/icons';
import { SidebarDrawerContext } from '../../internal/sidebarDrawer';
import { useControllableState } from '../../hooks/useControllableState';
import { Divider } from '../divider/Divider';
import { RoutedLink, useIsLinkActive } from '../link/LinkProvider';
import styles from './Sidebar.module.css';

const SidebarContext = createContext(true);

export type SidebarProps = PropsOf<
  'aside',
  {
    /** Expanded, or folded to icons (controlled). Use with `onOpenChange`. */
    open?: boolean;
    /** Expanded at the start, uncontrolled. */
    defaultOpen?: boolean;
    /** Fires when it is folded or expanded. */
    onOpenChange?: (open: boolean) => void;
    /** Above the items. */
    header?: ReactNode;
    /** Below the items, at the bottom. */
    footer?: ReactNode;
    /** Hide the collapse toggle. */
    noToggle?: boolean;
  }
>;

/** Collapsible navigation column; collapsed it becomes an icon rail. Sticky, full height. */
export function Sidebar({
  open,
  defaultOpen = true,
  onOpenChange,
  header,
  footer,
  noToggle = false,
  children,
  className,
  'aria-label': ariaLabel = 'Sidebar navigation',
  ...rest
}: SidebarProps) {
  const [unfolded, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const inDrawer = useContext(SidebarDrawerContext);
  const isOpen = unfolded || inDrawer;
  return (
    <SidebarContext.Provider value={isOpen}>
      <aside
        data-slot="sidebar"
        {...rest}
        aria-label={ariaLabel}
        className={cx(styles.sidebar, !isOpen && styles.collapsed, className)}
        data-state={isOpen ? 'open' : 'collapsed'}
      >
        {header && <div className={styles.header}>{header}</div>}
        <nav aria-label={ariaLabel} className={styles.nav}>{children}</nav>
        <div className={styles.bottom}>
          {footer && <div className={styles.footer}>{footer}</div>}
          {!noToggle && !inDrawer && (
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setOpen(!isOpen)}
              aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={isOpen}
            >
              {isOpen ? <ChevronLeftIcon /> : <ChevronRightIcon />}
            </button>
          )}
        </div>
      </aside>
    </SidebarContext.Provider>
  );
}

export type SidebarItemProps = PropsOf<
  'a',
  {
    /** The text. */
    label: ReactNode;
    /** The current page. Default: asked from the LinkProvider. */
    active?: boolean;
    disabled?: boolean;
    /** Usually an icon; stays visible when collapsed. */
    prefix?: ReactNode;
    /** After the label, e.g. a Badge. */
    suffix?: ReactNode;
    /** Fires when pressed. */
    onClick?: () => void;
    /** With a LinkProvider `isActive`: match `href` exactly rather than as a prefix. */
    end?: boolean;
  }
>;

/** One destination in a Sidebar. */
export function SidebarItem({ label, href, active: activeProp, end = false, disabled = false, prefix, suffix, onClick, className, ...rest }: SidebarItemProps) {
  const isOpen = useContext(SidebarContext);
  const active = useIsLinkActive()(href, end, activeProp);
  const cls = cx(styles.item, active && styles.active, disabled && styles.disabled, className);
  const title = !isOpen && typeof label === 'string' ? label : undefined;
  const body = (
    <>
      {prefix && <span className={styles.icon}>{prefix}</span>}
      <span className={styles.label}>{label}</span>
      {suffix && <span className={styles.suffix}>{suffix}</span>}
    </>
  );
  if (href && !disabled) {
    return (
      <RoutedLink data-slot="sidebar-item" {...rest} href={href} className={cls} title={title} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {body}
      </RoutedLink>
    );
  }
  return (
    <button data-slot="sidebar-item" type="button" className={cls} title={title} aria-current={active ? 'page' : undefined} disabled={disabled} onClick={onClick}>
      {body}
    </button>
  );
}

/** Heading for a group of items in a Sidebar. */
export function SidebarLabel({ children, className, ...rest }: PropsOf<'div'>) {
  return (
    <div data-slot="sidebar-label" {...rest} className={cx(styles.groupLabel, className)}>
      {children}
    </div>
  );
}

/** Separator between groups in a Sidebar. */
export function SidebarDivider() {
  return <Divider spacing="small" />;
}
