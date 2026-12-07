import { createContext, useContext, useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { CheckIcon, ChevronRightIcon } from '../../internal/icons';
import { getItems, useRovingFocus } from '../../internal/roving';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './Menu.module.css';

const ITEM = '[role^="menuitem"]';

/** Lets a containing Dropdown / ContextMenu close when an item is chosen. */
export const MenuContext = createContext<{ close: () => void } | null>(null);

/** Focus the first (or last) item of the menu inside `root`. */
export function focusMenuItem(root: HTMLElement | null, which: 'first' | 'last' = 'first') {
  const menu = root?.matches('[role="menu"]') ? root : root?.querySelector<HTMLElement>('[role="menu"]');
  if (!menu) return;
  const items = getItems(menu, ITEM);
  (which === 'first' ? items[0] : items[items.length - 1])?.focus();
}

export type MenuProps = PropsOf<'div'>;

/** A list of actions. Up/Down/Home/End and typeahead move between items. */
export function Menu({ className, onKeyDown, children, ...rest }: MenuProps) {
  const roving = useRovingFocus({ itemSelector: ITEM, typeahead: true });
  return (
    <div
      role="menu"
      {...rest}
      className={cx(styles.menu, className)}
      onKeyDown={(e) => {
        roving(e);
        onKeyDown?.(e);
      }}
    >
      {children}
    </div>
  );
}

export type MenuItemProps = PropsOf<
  'button',
  {
    /** Item text. `children` works too. */
    label?: ReactNode;
    /** Render as a link. */
    href?: string;
    prefix?: ReactNode;
    suffix?: ReactNode;
    /** Keyboard shortcut hint, e.g. "⌘K". Display only. */
    shortcut?: ReactNode;
    /** Makes it a checkable item (menuitemcheckbox). */
    checked?: boolean;
    /** Destructive styling. */
    danger?: boolean;
    /** Nested menu content (MenuItems). Opens on hover, Enter or ArrowRight. */
    submenu?: ReactNode;
    /** Fires when chosen by click, Enter or Space. */
    onSelect?: () => void;
    /** Close the containing menu after choosing. Default true, false for checkable items. */
    closeOnSelect?: boolean;
  }
>;

/** One action in a Menu. */
export function MenuItem({
  label,
  href,
  prefix,
  suffix,
  shortcut,
  checked,
  danger = false,
  submenu,
  onSelect,
  closeOnSelect = checked === undefined,
  disabled = false,
  children,
  className,
  onClick,
  onKeyDown,
  ref,
  ...rest
}: MenuItemProps) {
  const ctx = useContext(MenuContext);
  const sub = usePopover({ placement: 'right-start', distance: 2 });
  const itemRef = useRef<HTMLElement | null>(null);
  const isCheckable = checked !== undefined;

  // Focus the submenu's first item when it opens from the keyboard.
  const openedByKey = useRef(false);
  useEffect(() => {
    if (sub.open && openedByKey.current) requestAnimationFrame(() => focusMenuItem(sub.panelRef.current));
    openedByKey.current = false;
  }, [sub.open, sub.panelRef]);

  const choose = () => {
    if (disabled) return;
    if (submenu) {
      sub.setOpen(true);
      return;
    }
    onSelect?.();
    if (closeOnSelect) ctx?.close();
  };

  const body = (
    <>
      {isCheckable ? (
        <span className={styles.check}>{checked && <CheckIcon />}</span>
      ) : (
        prefix && <span className={styles.prefix}>{prefix}</span>
      )}
      <span className={styles.label}>{label ?? children}</span>
      {shortcut && <kbd className={styles.shortcut}>{shortcut}</kbd>}
      {suffix && <span className={styles.suffix}>{suffix}</span>}
      {submenu && <ChevronRightIcon className={styles.suffix} />}
    </>
  );

  const shared = {
    role: isCheckable ? 'menuitemcheckbox' : 'menuitem',
    'aria-checked': isCheckable ? checked : undefined,
    'aria-haspopup': submenu ? ('menu' as const) : undefined,
    'aria-expanded': submenu ? sub.open : undefined,
    'aria-disabled': disabled || undefined,
    tabIndex: -1,
    className: cx(styles.item, danger && styles.danger, disabled && styles.disabled, submenu ? overlay.anchor : undefined, className),
    style: submenu ? sub.triggerProps.style : undefined,
    onPointerEnter: submenu && !disabled ? () => sub.setOpen(true) : undefined,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (submenu && (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopPropagation();
        openedByKey.current = true;
        sub.setOpen(true);
      }
      onKeyDown?.(e as KeyboardEvent<HTMLButtonElement>);
    },
  };

  const submenuPanel = submenu && (
    <div {...sub.panelProps} className={cx(overlay.popover, overlay.panel)}>
      <Menu
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            sub.setOpen(false);
            itemRef.current?.focus();
          }
        }}
      >
        {submenu}
      </Menu>
    </div>
  );

  if (href && !disabled) {
    return (
      <a
        {...shared}
        ref={(el) => {
          itemRef.current = el;
          sub.triggerProps.ref(el);
        }}
        href={href}
        onClick={() => ctx?.close()}
      >
        {body}
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        {...rest}
        {...shared}
        ref={mergeRefs(ref, (el: HTMLButtonElement | null) => {
          itemRef.current = el;
          sub.triggerProps.ref(el);
        })}
        onClick={(e) => {
          choose();
          onClick?.(e);
        }}
      >
        {body}
      </button>
      {submenuPanel}
    </>
  );
}

export function MenuDivider({ className, ...rest }: PropsOf<'hr'>) {
  return <hr role="separator" {...rest} className={cx(styles.divider, className)} />;
}

/** Heading for a group of MenuItems. */
export function MenuLabel({ className, ...rest }: PropsOf<'div'>) {
  return <div role="presentation" {...rest} className={cx(styles.groupLabel, className)} />;
}
