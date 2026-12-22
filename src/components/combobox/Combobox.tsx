import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { HiddenValue } from '../../internal/HiddenValue';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { warn } from '../../internal/warn';
import { ChevronDownIcon, CloseIcon } from '../../internal/icons';
import { matchLabel, OptionList, optionStyles as styles, useOptionList, type ListOption } from '../../internal/OptionList';
import { useChanged } from '../../internal/useChanged';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import touch from '../../internal/touch.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { useClickOutside } from '../../hooks/useClickOutside';

export type ComboboxOption = ListOption;

export type ComboboxProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size'> &
  FieldProps & {
    /** The choices. From a server, pass the ones for the current query (see `onQueryChange`). */
    options: ComboboxOption[];
    /** Selected option value (controlled); `''` for none. */
    value?: string;
    /** Option selected at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with the chosen option's `value`, or `''` when cleared. */
    onChange?: (value: string) => void;
    /** Height and text size. */
    size?: ControlSize;
    /** Add a button that empties it. */
    clearable?: boolean;
    /** Custom matching. Default: case-insensitive substring of the label. `false` shows every option, for a server that already filtered. */
    filter?: ((option: ComboboxOption, query: string) => boolean) | false;
    /** Fires as people type. Fetch matching `options`, with `filter={false}` and `loading`. Debounce it yourself. */
    onQueryChange?: (query: string) => void;
    /** Show `loadingText` in place of the options. */
    loading?: boolean;
    /** Shown while `loading`. */
    loadingText?: ReactNode;
    /** Accept typed text that matches no option; `onChange` receives the text. */
    allowCustom?: boolean;
    /** Shown when nothing matches. */
    emptyText?: ReactNode;
    /** Form field name. Submits the option's `value`, not its label. */
    name?: string;
  };

/**
 * Type-to-filter select, for a long list. Up/Down move, Enter picks, Escape closes. Native props go
 * to the input. For several choices use `MultiSelect`.
 *
 * Parts (`data-slot`): `combobox`, `combobox-label`, `combobox-control` (the box), `combobox-input`,
 * `combobox-clear`, `combobox-icon`, `combobox-panel`, `combobox-list`, `combobox-option`,
 * `combobox-status`, `combobox-help`, `combobox-error`.
 */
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
  filter = matchLabel,
  onQueryChange,
  loading = false,
  loadingText,
  allowCustom = false,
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
}: ComboboxProps) {
  const [selected, setSelected] = useControllableState({ value, defaultValue, onChange });
  // The chosen option may not be in the next set of results.
  const found = options.find((o) => o.value === selected);
  const [known, setKnown] = useState(found);
  if (found && (found.value !== known?.value || found.label !== known.label)) setKnown(found);
  const selectedLabel = found?.label ?? (known?.value === selected ? known.label : allowCustom ? selected : '');
  if (selected && !selectedLabel && options.length && !loading && !onQueryChange) {
    warn('Combobox', `value ${JSON.stringify(selected)} matches no option, so the field looks empty. Values: ${options.slice(0, 5).map((o) => o.value).join(', ')}${options.length > 5 ? ', …' : ''}.`);
  }

  const [query, setQueryState] = useState(selectedLabel);
  const [typing, setTyping] = useState(false);
  const ids = useFieldIds({ id, name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const list = useOptionList({ component: 'Combobox', options, query: typing ? query : '', filter, pickFirst: typing && query !== '' });
  const pop = usePopover({ mode: 'manual', placement: 'bottom-start', distance: 4 });
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { open, setOpen, panelRef } = pop;

  // Follow external value changes.
  const changed = [useChanged(selected), useChanged(selectedLabel)].includes(true);
  if (changed && !typing) setQueryState(selectedLabel);

  const setQuery = (q: string) => {
    setQueryState(q);
    onQueryChange?.(q);
  };
  const finish = (text: string) => {
    setQueryState(text);
    // The next opening lists everything again, so the server's results should match that.
    if (typing) onQueryChange?.('');
    setTyping(false);
    setOpen(false);
    list.setActive(-1);
  };
  const pick = (o: ComboboxOption) => {
    setKnown(o);
    setSelected(o.value);
    finish(o.label);
  };
  /** Leaving without picking: the typed text if that is allowed, nothing if it was emptied, else what was there. */
  const leave = () => {
    if (typing && allowCustom && query) {
      setSelected(query);
      finish(query);
    } else if (typing && clearable && !query) {
      setSelected('');
      finish('');
    } else finish(selectedLabel);
  };

  useClickOutside([host, panelRef], () => open && leave(), open);

  return (
    <FieldShell {...ids} slotName="combobox" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div
        ref={mergeRefs(host, pop.triggerProps.ref)}
        data-slot={slot('combobox', 'control')}
        style={pop.triggerProps.style}
        className={cx(f.control, f[size], overlay.anchor, styles.control)}
        onMouseDown={(e) => {
          // The chevron and the padding act for the input, without taking its focus.
          if (e.target !== input.current) e.preventDefault();
        }}
        onClick={(e) => {
          if (disabled || (e.target as Element).closest('button')) return;
          if (open && e.target !== input.current) leave();
          else {
            input.current?.focus();
            setOpen(true);
          }
        }}
      >
        <input
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, input)}
          data-slot={slot('combobox', 'input')}
          role="combobox"
          aria-expanded={open}
          aria-controls={list.listId}
          aria-autocomplete="list"
          aria-activedescendant={open ? list.activeId : undefined}
          autoComplete="off"
          className={f.native}
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onFocus={(e) => {
            setOpen(true);
            onFocus?.(e);
          }}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setTyping(true);
            list.setActive(-1);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            const current = open && !loading ? list.shown[list.active] : undefined;
            if (e.key === 'Tab') {
              // Keep going to the next field.
              if (open && typing && current) pick(current);
              else if (open) leave();
              return;
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              setOpen(true);
              list.move(e.key === 'ArrowDown' ? 1 : -1);
            } else if (e.key === 'Enter' && open) {
              if (current) pick(current);
              else leave();
            } else if (e.key === 'Escape' && open) finish(selectedLabel);
            else return;
            e.preventDefault();
          }}
        />
        {clearable && query && !disabled && (
          <button
            type="button"
            data-slot={slot('combobox', 'clear')}
            className={cx(f.iconButton, touch.target)}
            tabIndex={-1}
            aria-label="Clear"
            onClick={() => {
              setSelected('');
              setQuery('');
              setTyping(false);
              input.current?.focus();
            }}
          >
            <CloseIcon />
          </button>
        )}
        <ChevronDownIcon data-slot={slot('combobox', 'icon')} className={cx(styles.chevron, open && styles.chevronOpen)} />
      </div>
      <HiddenValue name={name} form={form} value={selected} disabled={disabled} />
      <div {...pop.panelProps} data-slot={slot('combobox', 'panel')} className={cx(overlay.popover, overlay.panel, styles.panel)}>
        <OptionList
          component="combobox"
          list={list}
          label={typeof label === 'string' ? label : (rest['aria-label'] ?? placeholder ?? 'Options')}
          isSelected={(o) => o.value === selected}
          onPick={pick}
          loading={loading}
          loadingText={loadingText}
          emptyText={emptyText}
        />
      </div>
    </FieldShell>
  );
}
