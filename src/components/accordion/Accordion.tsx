import { useId, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronRightIcon } from '../../internal/icons';
import { useRovingFocus } from '../../internal/roving';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Accordion.module.css';

export interface AccordionItemConfig {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export type AccordionProps = PropsOf<
  'div',
  {
    /** The sections, each with a title and content. */
    items: AccordionItemConfig[];
    /** Open items (controlled). */
    value?: string[];
    /** Items open at the start, uncontrolled. */
    defaultValue?: string[];
    /** Allow more than one item open at once. */
    multiple?: boolean;
    /** Fires with the `value` of every open item. */
    onChange?: (value: string[]) => void;
  }
>;

/** Up/Down/Home/End move between headers. */
export function Accordion({
  items,
  value: valueProp,
  defaultValue = [],
  multiple = false,
  onChange,
  className,
  ...rest
}: AccordionProps) {
  const [open, setOpen] = useControllableState({ value: valueProp, defaultValue, onChange });
  const baseId = useId();
  const onKeyDown = useRovingFocus({ itemSelector: `.${styles.header}`, loop: false });

  const toggle = (v: string) => {
    if (open.includes(v)) setOpen(open.filter((x) => x !== v));
    else setOpen(multiple ? [...open, v] : [v]);
  };

  return (
    <div data-slot="accordion" {...rest} className={cx(styles.accordion, className)} onKeyDown={onKeyDown}>
      {items.map((item) => {
        const isOpen = open.includes(item.value);
        const headerId = `${baseId}-h-${item.value}`;
        const panelId = `${baseId}-p-${item.value}`;
        return (
          <div key={item.value} className={cx(styles.item, isOpen && styles.open)}>
            <h3 className={styles.heading}>
              <button
                type="button"
                id={headerId}
                className={styles.header}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
              >
                <ChevronRightIcon className={styles.caret} />
                {item.label}
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={headerId} className={styles.content} hidden={!isOpen}>
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
