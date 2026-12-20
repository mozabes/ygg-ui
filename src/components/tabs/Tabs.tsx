import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useRovingFocus } from '../../internal/roving';
import { slot } from '../../internal/slot';
import { useControllableState } from '../../hooks/useControllableState';
import { RoutedLink, useIsLinkActive } from '../link/LinkProvider';
import styles from './Tabs.module.css';

export interface TabItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Panel content for this tab. Alternative to the `children` render function. */
  content?: ReactNode;
  /**
   * Makes the row navigation: tabs render as links (through the LinkProvider's component) in a
   * `<nav>`, and the current one gets `aria-current="page"`. Give every tab an `href` or none.
   */
  href?: string;
  /** Link mode: with a LinkProvider `isActive`, match `href` exactly rather than as a prefix. */
  end?: boolean;
  /** Link mode: marks this tab current, overriding the LinkProvider's `isActive`. */
  active?: boolean;
}

export type TabsProps = Omit<PropsOf<'div'>, 'children' | 'onChange' | 'defaultValue'> & {
  /** The tabs, in order. */
  tabs: TabItem[];
  /** The selected tab (controlled). Use with `onChange`. */
  value?: string;
  /** The tab selected at the start. Default: the first. */
  defaultValue?: string;
  /** Fires with the `value` of the tab chosen. */
  onChange?: (value: string) => void;
  /** Renders the active panel. Use this or per-tab `content`. */
  children?: (value: string) => ReactNode;
  /** `line` underlines the active tab; `pill` fills it. */
  variant?: 'line' | 'pill';
  /** Stretch tabs to fill the row. */
  fill?: boolean;
  /** `small` for dense tool UIs (editors, panels). */
  size?: 'small' | 'medium';
  /** Content at the end of the tab row, e.g. buttons that act on the active panel. */
  actions?: ReactNode;
  /**
   * Fill the parent's height: the panel takes the remaining space with no padding and owns
   * its own scrolling. For editors and other full-bleed panels.
   */
  stretch?: boolean;
  /** Accessible name for the row. Link mode names the `<nav>` with it. */
  label?: string;
};

/**
 * Arrow keys move between tabs and select them; Home/End jump to the ends. Give the tabs `href`s
 * and the row becomes route navigation instead (see `TabItem.href`).
 *
 * Parts (`data-slot`): `tabs`, `tabs-bar`, `tabs-list`, `tabs-tab`, `tabs-actions`, `tabs-panel`.
 */
export function Tabs({
  tabs,
  value,
  defaultValue = tabs[0]?.value ?? '',
  onChange,
  children,
  variant = 'line',
  fill = false,
  size = 'medium',
  actions,
  stretch = false,
  label,
  className,
  ...rest
}: TabsProps) {
  const linkActive = useIsLinkActive();
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const id = useId();
  const roving = useRovingFocus({ itemSelector: '[role="tab"]', orientation: 'horizontal', rovingTabIndex: true });
  const tabId = (v: string) => `${id}-tab-${v}`;
  const panelId = (v: string) => `${id}-panel-${v}`;
  const linkMode = tabs.some((t) => t.href !== undefined);

  // A row too long for the screen starts scrolled to the current tab, and follows it. Only the row
  // moves (scrollIntoView would move the page as well).
  const list = useRef<HTMLDivElement>(null);
  const shown = useRef<Element | null | undefined>(null);
  useEffect(() => {
    const row = list.current;
    const tab = row?.querySelector('[aria-selected="true"], [aria-current="page"]');
    if (tab && tab !== shown.current) {
      const r = row!.getBoundingClientRect();
      const t = tab.getBoundingClientRect();
      if (t.left < r.left || t.right > r.right) row!.scrollLeft += t.left - r.left - (r.width - t.width) / 2;
    }
    shown.current = tab;
  });

  if (linkMode) {
    // Navigation, not a tablist: links are ordinary tab stops and the URL says what's current.
    const isCurrent = (t: TabItem) => (value !== undefined && t.active === undefined ? value === t.value : linkActive(t.href, t.end ?? false, t.active));
    const currentTab = tabs.find(isCurrent);
    const linkPanel = currentTab ? (children ? children(currentTab.value) : currentTab.content) : undefined;
    return (
      <div {...rest} data-slot={slot('tabs')} className={cx(styles.tabs, styles[variant], styles[size], stretch && styles.stretch, className)}>
        <div data-slot={slot('tabs', 'bar')} className={styles.bar}>
          <nav ref={list} data-slot={slot('tabs', 'list')} aria-label={label} className={cx(styles.list, fill && styles.fill)}>
            {tabs.map((t) =>
              t.disabled || t.href === undefined ? (
                <span key={t.value} data-slot={slot('tabs', 'tab')} className={styles.tab} aria-disabled="true" data-disabled="">
                  {t.label}
                </span>
              ) : (
                <RoutedLink
                  key={t.value}
                  href={t.href}
                  data-slot={slot('tabs', 'tab')}
                  className={styles.tab}
                  aria-current={isCurrent(t) ? 'page' : undefined}
                  onClick={() => onChange?.(t.value)}
                >
                  {t.label}
                </RoutedLink>
              ),
            )}
          </nav>
          {actions !== undefined && <div data-slot={slot('tabs', 'actions')} className={styles.actions}>{actions}</div>}
        </div>
        {linkPanel !== undefined && <div data-slot={slot('tabs', 'panel')} className={styles.panel}>{linkPanel}</div>}
      </div>
    );
  }

  const active = tabs.find((t) => t.value === current);
  const panel = children ? children(current) : active?.content;

  return (
    <div {...rest} data-slot={slot('tabs')} className={cx(styles.tabs, styles[variant], styles[size], stretch && styles.stretch, className)}>
      <div data-slot={slot('tabs', 'bar')} className={styles.bar}>
        <div
          ref={list}
          data-slot={slot('tabs', 'list')}
          role="tablist"
          aria-label={label}
          className={cx(styles.list, fill && styles.fill)}
          onKeyDown={(e) => {
            roving(e);
            // Selection follows focus.
            const focused = document.activeElement as HTMLElement | null;
            const v = focused?.dataset.value;
            if (v && v !== current) setCurrent(v);
          }}
        >
          {tabs.map((t) => (
            <button
              key={t.value}
              id={tabId(t.value)}
              type="button"
              role="tab"
              data-slot={slot('tabs', 'tab')}
              data-value={t.value}
              className={styles.tab}
              aria-selected={current === t.value}
              // Only the current panel is rendered; pointing at one that isn't there is invalid.
              aria-controls={panel !== undefined && current === t.value ? panelId(t.value) : undefined}
              tabIndex={current === t.value ? 0 : -1}
              disabled={t.disabled}
              onClick={() => setCurrent(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {actions !== undefined && <div data-slot={slot('tabs', 'actions')} className={styles.actions}>{actions}</div>}
      </div>
      {panel !== undefined && (
        <div data-slot={slot('tabs', 'panel')} id={panelId(current)} role="tabpanel" aria-labelledby={tabId(current)} tabIndex={0} className={styles.panel}>
          {panel}
        </div>
      )}
    </div>
  );
}
