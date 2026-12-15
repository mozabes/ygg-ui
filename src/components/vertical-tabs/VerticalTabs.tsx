import { useId, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useRovingFocus } from '../../internal/roving';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './VerticalTabs.module.css';

export interface VerticalTabItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  panel: ReactNode;
}

export type VerticalTabsProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & {
  /** The tabs, each with the panel it shows. */
  items: VerticalTabItem[];
  /** The open tab (controlled). Use with `onChange`. */
  value?: string;
  /** The tab open at the start. Default: the first that isn't disabled. */
  defaultValue?: string;
  /** Fires with the tab's `value`. */
  onChange?: (value: string) => void;
};

/**
 * Tabs down the side. Up/Down move and select, Home/End jump to the ends.
 *
 * Parts, for styling: `vertical-tabs-list`, `vertical-tabs-tab`, `vertical-tabs-panel`.
 */
export function VerticalTabs({ items, value, defaultValue = items.find((i) => !i.disabled)?.value ?? '', onChange, className, ...rest }: VerticalTabsProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const id = useId();
  const roving = useRovingFocus({ itemSelector: '[role="tab"]', orientation: 'vertical', rovingTabIndex: true });
  const active = items.find((i) => i.value === current);
  return (
    <div data-slot="vertical-tabs" {...rest} className={cx(styles.host, className)}>
      <div
        role="tablist"
        data-slot="vertical-tabs-list"
        aria-orientation="vertical"
        className={styles.tabList}
        onKeyDown={(e) => {
          roving(e);
          const v = (document.activeElement as HTMLElement | null)?.dataset.value;
          if (v && v !== current) setCurrent(v);
        }}
      >
        {items.map((item) => (
          <button
            key={item.value}
            id={`${id}-${item.value}`}
            type="button"
            role="tab"
            data-slot="vertical-tabs-tab"
            aria-controls={item.value === current ? `${id}-panel` : undefined}
            data-value={item.value}
            tabIndex={item.value === current ? 0 : -1}
            className={cx(styles.tab, item.value === current && styles.active)}
            aria-selected={item.value === current}
            disabled={item.disabled}
            onClick={() => setCurrent(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} data-slot="vertical-tabs-panel" className={styles.panel} role="tabpanel" aria-labelledby={`${id}-${current}`}>
        {active?.panel}
      </div>
    </div>
  );
}
