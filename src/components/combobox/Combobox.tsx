import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { ChevronDownIcon, CloseIcon } from '../../internal/icons';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { useClickOutside } from '../../hooks/useClickOutside';
import styles from './Combobox.module.css';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export type ComboboxProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size'> &
  FieldProps & {
    options: ComboboxOption[];
    /** Selected option value (controlled). */
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    size?: ControlSize;
    clearable?: boolean;
    /** Custom matching. Default: case-insensitive substring of the label. */
    filter?: (option: ComboboxOption, query: string) => boolean;
    /** Accept typed text that matches no option; `onChange` receives the text. */
    allowCustom?: boolean;
    emptyText?: ReactNode;
  };

const defaultFilter = (o: ComboboxOption, q: string) => o.label.toLowerCase().includes(q.toLowerCase());

/** Type-to-filter select. Up/Down move, Enter picks, Escape closes. Native props go to the input. */
export function Combobox({
  options,
  value,
  defaultValue = '',
  onChange,
  label,
  helpText,
  error,
  required,
  size = 'medium',
  clearable = false,
  filter = defaultFilter,
  allowCustom = false,
  emptyText = 'No matches',
  placeholder,
  disabled,
  className,
  style,
  id,
  ref,
  'aria-describedby': describedBy,
  ...rest
}: ComboboxProps) {
  const [selected, setSelected] = useControllableState({ value, defaultValue, onChange });
  const labelFor = (v: string) => options.find((o) => o.value === v)?.label ?? (allowCustom ? v : '');
  const [query, setQuery] = useState(() => labelFor(selected));
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const ids = useFieldIds({ id, helpText, error, 'aria-describedby': describedBy });
  const listId = useId();
  const pop = usePopover({ mode: 'manual', placement: 'bottom-start', distance: 4 });
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { open, setOpen, panelRef } = pop;

  // Follow external value changes.
  useEffect(() => {
    if (!typing) setQuery(labelFor(selected));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, options]);

  const shown = typing && query ? options.filter((o) => filter(o, query)) : options;

  const commit = (o: ComboboxOption | undefined) => {
    if (o && !o.disabled) {
      setSelected(o.value);
      setQuery(o.label);
    } else if (allowCustom && query) {
      setSelected(query);
    } else {
      setQuery(labelFor(selected));
    }
    setTyping(false);
    setOpen(false);
    setActive(-1);
  };

  useClickOutside([host, panelRef], () => open && commit(undefined), open);

  useEffect(() => {
    if (active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  const move = (delta: number) => {
    if (!open) setOpen(true);
    let i = active;
    for (let n = 0; n < shown.length; n++) {
      i = (i + delta + shown.length) % shown.length;
      if (!shown[i]?.disabled) break;
    }
    setActive(i);
  };

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div
        ref={mergeRefs(host, pop.triggerProps.ref)}
        style={pop.triggerProps.style}
        className={cx(f.control, f[size], overlay.anchor, styles.control)}
      >
        <input
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, input)}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          className={f.native}
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onFocus={(e) => {
            setOpen(true);
            rest.onFocus?.(e);
          }}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setTyping(true);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') move(1);
            else if (e.key === 'ArrowUp') move(-1);
            else if (e.key === 'Enter' && open) commit(shown[active]);
            else if (e.key === 'Escape' && open) {
              setOpen(false);
              setTyping(false);
              setQuery(labelFor(selected));
            } else if (e.key === 'Tab' && open) commit(typing ? shown[active] : undefined);
            else return rest.onKeyDown?.(e);
            e.preventDefault();
          }}
        />
        {clearable && query && !disabled && (
          <button
            type="button"
            className={f.iconButton}
            tabIndex={-1}
            aria-label="Clear"
            onClick={() => {
              setSelected('');
              setQuery('');
              input.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        )}
        <ChevronDownIcon className={cx(styles.chevron, open && styles.chevronOpen)} />
      </div>
      <div {...pop.panelProps} className={cx(overlay.popover, overlay.panel, styles.panel)}>
        <div id={listId} role="listbox" aria-label={typeof label === 'string' ? label : (placeholder ?? 'Options')} className={styles.list}>
          {shown.length === 0 && <div className={styles.empty}>{emptyText}</div>}
          {shown.map((o, i) => (
            <div
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === selected}
              aria-disabled={o.disabled || undefined}
              className={cx(styles.option, i === active && styles.active, o.disabled && styles.disabled)}
              onPointerMove={() => !o.disabled && setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => commit(o)}
            >
              <span className={styles.text}>
                <span className={styles.label} title={o.label}>
                  {o.label}
                </span>
                {o.description && <span className={styles.description}>{o.description}</span>}
              </span>
              {o.value === selected && <span className={styles.check} aria-hidden="true">✓</span>}
            </div>
          ))}
        </div>
      </div>
    </FieldShell>
  );
}
