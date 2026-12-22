import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { HiddenValue } from '../../internal/HiddenValue';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { ChevronDownIcon, CloseIcon } from '../../internal/icons';
import { matchLabel, OptionList, optionStyles, useOptionList, type ListOption } from '../../internal/OptionList';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import touch from '../../internal/touch.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { useClickOutside } from '../../hooks/useClickOutside';
import { Tag } from '../tag/Tag';
import styles from './MultiSelect.module.css';

export type MultiSelectOption = ListOption;

export type MultiSelectProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'max'> &
  FieldProps & {
    /** The choices. From a server, pass the ones for the current query (see `onQueryChange`). */
    options: MultiSelectOption[];
    /** Selected option values (controlled), in the order they were chosen. */
    value?: string[];
    /** Options selected at first, when uncontrolled. */
    defaultValue?: string[];
    /** Fires with every selected value when one is added or removed. */
    onChange?: (value: string[]) => void;
    /** Height and text size. */
    size?: ControlSize;
    /** Add a button that removes them all. */
    clearable?: boolean;
    /** Most that can be chosen. The other options are disabled once it is reached. */
    max?: number;
    /** Custom matching. Default: case-insensitive substring of the label. `false` shows every option, for a server that already filtered. */
    filter?: ((option: MultiSelectOption, query: string) => boolean) | false;
    /** Fires as people type. Fetch matching `options`, with `filter={false}` and `loading`. Debounce it yourself. */
    onQueryChange?: (query: string) => void;
    /** Show `loadingText` in place of the options. */
    loading?: boolean;
    /** Shown while `loading`. */
    loadingText?: ReactNode;
    /** Shown when nothing matches. */
    emptyText?: ReactNode;
    /** Form field name. Submits one entry per choice: read them with `formData.getAll(name)`. */
    name?: string;
  };

/**
 * Choose several from a list, with type-to-filter. Choices show as removable tags. Up/Down move,
 * Enter adds or removes, Backspace on empty removes the last, Escape closes. For a short list that
 * fits on the page use `CheckboxGroup`; for free text, `TagsInput`.
 *
 * Parts (`data-slot`): `multi-select`, `multi-select-label`, `multi-select-control` (the box),
 * `multi-select-input`, `multi-select-clear`, `multi-select-icon`, `multi-select-panel`,
 * `multi-select-list`, `multi-select-option`, `multi-select-status`, `multi-select-help`, `multi-select-error`.
 */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  label,
  helpText,
  error,
  required,
  size = 'medium',
  clearable = false,
  max,
  filter = matchLabel,
  onQueryChange,
  loading = false,
  loadingText,
  emptyText,
  placeholder,
  disabled,
  className,
  style,
  id,
  name,
  form,
  ref,
  onKeyDown,
  onFocus,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: MultiSelectProps) {
  const [selected, setSelected] = useControllableState({ value, defaultValue, onChange });
  const [query, setQueryState] = useState('');
  const ids = useFieldIds({ id, name, helpText, error, missing: !!required && selected.length === 0, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  // A chosen option may not be in the next set of results; its tag keeps the label.
  const [labels, setLabels] = useState(() => new Map(options.map((o) => [o.value, o.label])));
  const known = new Map([...labels, ...options.map((o) => [o.value, o.label] as const)]);
  if (options.some((o) => labels.get(o.value) !== known.get(o.value))) setLabels(known);
  const full = max !== undefined && selected.length >= max;
  const usable = full ? options.map((o) => (selected.includes(o.value) ? o : { ...o, disabled: true })) : options;
  const list = useOptionList({ component: 'MultiSelect', options: usable, query, filter, pickFirst: query !== '' });
  const pop = usePopover({ mode: 'manual', placement: 'bottom-start', distance: 4 });
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { open, setOpen, panelRef } = pop;

  const setQuery = (q: string) => {
    if (q === query) return;
    setQueryState(q);
    onQueryChange?.(q);
  };
  const close = () => {
    setOpen(false);
    setQuery('');
    list.setActive(-1);
  };
  const toggle = (v: string) => setSelected((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  const pick = (o: MultiSelectOption) => {
    toggle(o.value);
    setQuery('');
  };

  useClickOutside([host, panelRef], close, open);

  return (
    <FieldShell {...ids} slotName="multi-select" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div
        ref={mergeRefs(host, pop.triggerProps.ref)}
        data-slot={slot('multi-select', 'control')}
        style={pop.triggerProps.style}
        className={cx(f.control, f[size], overlay.anchor, optionStyles.control, styles.control)}
        onMouseDown={(e) => {
          if (e.target !== input.current) e.preventDefault();
        }}
        onClick={(e) => {
          if (disabled || (e.target as Element).closest('button')) return;
          if (open && e.target !== input.current) close();
          else {
            input.current?.focus();
            setOpen(true);
          }
        }}
      >
        <div className={styles.tags}>
          {selected.map((v) => {
            const text = known.get(v) ?? v;
            return (
              <Tag key={v} variant="neutral" removable={!disabled} removeLabel={`Remove ${text}`} onRemove={() => toggle(v)}>
                {text}
              </Tag>
            );
          })}
          <input
            {...rest}
            {...ids.controlAria}
            ref={mergeRefs(ref, input)}
            data-slot={slot('multi-select', 'input')}
            role="combobox"
            aria-expanded={open}
            aria-controls={list.listId}
            aria-autocomplete="list"
            aria-activedescendant={open ? list.activeId : undefined}
            aria-required={required || undefined}
            autoComplete="off"
            className={cx(f.native, styles.input)}
            value={query}
            placeholder={selected.length === 0 ? placeholder : undefined}
            disabled={disabled}
            onFocus={(e) => {
              setOpen(true);
              onFocus?.(e);
            }}
            onChange={(e) => {
              setQuery(e.currentTarget.value);
              list.setActive(-1);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.defaultPrevented) return;
              const current = open && !loading ? list.shown[list.active] : undefined;
              if (e.key === 'Tab') return close();
              if (e.key === 'Backspace') {
                if (query === '' && selected.length) setSelected(selected.slice(0, -1));
                return;
              }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                setOpen(true);
                list.move(e.key === 'ArrowDown' ? 1 : -1);
              } else if (e.key === 'Enter' && open) {
                if (current) pick(current);
              } else if (e.key === 'Escape' && open) close();
              else return;
              e.preventDefault();
            }}
          />
        </div>
        {clearable && selected.length > 0 && !disabled && (
          <button
            type="button"
            data-slot={slot('multi-select', 'clear')}
            className={cx(f.iconButton, touch.target)}
            aria-label="Clear all"
            onClick={() => {
              setSelected([]);
              input.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        )}
        <ChevronDownIcon data-slot={slot('multi-select', 'icon')} className={cx(optionStyles.chevron, open && optionStyles.chevronOpen)} />
      </div>
      <HiddenValue name={name} form={form} value={selected} disabled={disabled} />
      <div {...pop.panelProps} data-slot={slot('multi-select', 'panel')} className={cx(overlay.popover, overlay.panel, optionStyles.panel)}>
        <OptionList
          component="multi-select"
          list={list}
          label={typeof label === 'string' ? label : (rest['aria-label'] ?? placeholder ?? 'Options')}
          isSelected={(o) => selected.includes(o.value)}
          onPick={pick}
          multiple
          loading={loading}
          loadingText={loadingText}
          emptyText={emptyText}
        />
      </div>
    </FieldShell>
  );
}
