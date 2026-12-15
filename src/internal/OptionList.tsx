import { useEffect, useId, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { cx } from './cx';
import { slot } from './slot';
import { duplicates, warn } from './warn';
import styles from './options.module.css';

export interface ListOption {
  /** What `onChange` gets and the form submits. Unique in the list. */
  value: string;
  /** What people read, and what typing matches. */
  label: string;
  /** Smaller line under the label. */
  description?: string;
  /** Shown but can't be chosen. */
  disabled?: boolean;
}

export const matchLabel = (o: ListOption, q: string) => o.label.toLowerCase().includes(q.trim().toLowerCase());

interface Options<O extends ListOption> {
  component: string;
  options: O[];
  query: string;
  /** False when the options already answer the query (the server filtered them). */
  filter: ((option: O, query: string) => boolean) | false;
  /** Highlight the first match, so Enter takes it. */
  pickFirst: boolean;
}

/** The highlighted option of a list that keeps DOM focus in an input (`aria-activedescendant`). */
export function useOptionList<O extends ListOption>({ component, options, query, filter, pickFirst }: Options<O>) {
  const listId = useId();
  const [wanted, setActive] = useState(-1);
  const shown = query && filter ? options.filter((o) => filter(o, query)) : options;
  const usable = (i: number) => !!shown[i] && !shown[i].disabled;
  // The list can change under the highlight, e.g. when results arrive.
  const active = usable(wanted) ? wanted : pickFirst ? shown.findIndex((o) => !o.disabled) : -1;

  const twice = duplicates(options.map((o) => o.value));
  if (twice.length) warn(component, `two options have the value ${JSON.stringify(twice[0])}, so only the first can be chosen. Make each \`value\` unique.`);

  useEffect(() => {
    if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  const move = (delta: number) => {
    let i = active < 0 && delta < 0 ? 0 : active;
    for (let n = 0; n < shown.length; n++) {
      i = (i + delta + shown.length) % shown.length;
      if (usable(i)) return setActive(i);
    }
  };
  return { listId, shown, active, setActive, move, activeId: active >= 0 ? `${listId}-${active}` : undefined };
}

interface OptionListProps<O extends ListOption> {
  component: string;
  list: ReturnType<typeof useOptionList<O>>;
  label: string;
  isSelected: (option: O) => boolean;
  onPick: (option: O) => void;
  multiple?: boolean;
  loading?: boolean;
  loadingText?: ReactNode;
  emptyText?: ReactNode;
  /** For a list with no input: it holds the focus and the keys itself. */
  keyboard?: { ref: Ref<HTMLDivElement>; onKeyDown: (e: KeyboardEvent) => void };
}

export function OptionList<O extends ListOption>({ component, list, label, isSelected, onPick, multiple, loading, loadingText = 'Loading…', emptyText = 'No matches', keyboard }: OptionListProps<O>) {
  const { listId, shown, active, setActive } = list;
  return (
    <>
      <div
        {...(keyboard && { ...keyboard, tabIndex: 0, 'aria-activedescendant': list.activeId })}
        id={listId} role="listbox" data-slot={slot(component, 'list')} aria-label={label} aria-multiselectable={multiple || undefined} aria-busy={loading || undefined} className={styles.list}>
        {!loading &&
          shown.map((o, i) => (
            <div
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              data-slot={slot(component, 'option')}
              aria-selected={isSelected(o)}
              aria-disabled={o.disabled || undefined}
              className={cx(styles.option, i === active && styles.active, o.disabled && styles.disabled)}
              onPointerMove={() => !o.disabled && setActive(i)}
              // Focus stays in the input.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => !o.disabled && onPick(o)}
            >
              <span className={styles.text}>
                <span className={styles.label} title={o.label}>
                  {o.label}
                </span>
                {o.description && <span className={styles.description}>{o.description}</span>}
              </span>
              {isSelected(o) && <span className={styles.check} aria-hidden="true">✓</span>}
            </div>
          ))}
      </div>
      {/* Outside the listbox, which may only hold options, and announced. */}
      <div role="status" data-slot={slot(component, 'status')} className={styles.empty}>
        {loading ? loadingText : shown.length === 0 ? emptyText : null}
      </div>
    </>
  );
}

export { styles as optionStyles };
