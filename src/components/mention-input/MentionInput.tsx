import { useRef, useState } from 'react';
import { cx } from '../../internal/cx';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { matchLabel, OptionList, optionStyles, useOptionList, type ListOption } from '../../internal/OptionList';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './MentionInput.module.css';

export type MentionOption = ListOption;

export type MentionInputProps = Omit<PropsOf<'textarea'>, 'value' | 'defaultValue' | 'onChange'> &
  FieldProps & {
    /** People, tags or whatever can be mentioned. */
    options: MentionOption[];
    /** The text (controlled). A mention is the trigger and the option's label, as in `@Ana Kim`. */
    value?: string;
    /** Text at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with the text on every change. */
    onChange?: (value: string) => void;
    /** Fires when one is picked. */
    onMention?: (option: MentionOption) => void;
    /** What is typed after the trigger so far, or null when the list closes. For asking a server. */
    onQueryChange?: (query: string | null) => void;
    /** Character that opens the list. */
    trigger?: string;
    /** The options are on their way. */
    loading?: boolean;
    /** Padding and text size. */
    size?: ControlSize;
  };

/** The word being typed at the caret, if it starts with the trigger: `Ask @an|`. */
function mentionAt(text: string, caret: number, trigger: string) {
  const start = text.lastIndexOf(trigger, caret - 1);
  if (start < 0 || caret < start + trigger.length) return null;
  // `me@example.com` mentions nobody.
  if (start > 0 && !/[\s([{"']/.test(text[start - 1])) return null;
  const query = text.slice(start + trigger.length, caret);
  return /\s/.test(query) ? null : { start, query };
}

/**
 * A text area that offers names once you type `@`. Arrows move, Enter or Tab picks, Escape closes. The
 * value is plain text. `ref` and native props go to the `<textarea>`.
 *
 * Parts (`data-slot`): `mention-input`, `mention-input-label`, `mention-input-control`,
 * `mention-input-input`, `mention-input-panel`, `mention-input-list`, `mention-input-option`,
 * `mention-input-status`, `mention-input-help`, `mention-input-error`.
 */
export function MentionInput({
  options,
  value,
  defaultValue = '',
  onChange,
  onMention,
  onQueryChange,
  trigger = '@',
  loading = false,
  size = 'medium',
  label,
  helpText,
  error,
  required,
  disabled,
  rows = 3,
  id,
  ref,
  className,
  style,
  onKeyDown,
  onSelect,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: MentionInputProps) {
  const [text, setText] = useControllableState({ value, defaultValue, onChange });
  const [mention, setMention] = useState<{ start: number; query: string } | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const host = useRef<HTMLDivElement>(null);
  /** Escape closed the list for the mention starting here. */
  const dismissed = useRef(-1);
  const ids = useFieldIds({ id, name: rest.name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const list = useOptionList({ component: 'MentionInput', options, query: mention?.query ?? '', filter: onQueryChange ? false : matchLabel, pickFirst: true });
  const open = mention !== null && (loading || list.shown.length > 0);
  const pop = usePopover({ mode: 'manual', placement: 'bottom-start', distance: 4, open });

  const look = (next: { start: number; query: string } | null) => {
    if (next?.start === mention?.start && next?.query === mention?.query) return;
    setMention(next);
    list.setActive(-1);
    onQueryChange?.(next?.query ?? null);
  };
  const follow = (el: HTMLTextAreaElement) => {
    const at = el.selectionStart === el.selectionEnd ? mentionAt(el.value, el.selectionStart, trigger) : null;
    if (!at) dismissed.current = -1;
    look(at && at.start !== dismissed.current ? at : null);
  };
  const pick = (o: MentionOption) => {
    const el = input.current;
    if (!el || !mention) return;
    const end = mention.start + trigger.length + mention.query.length;
    const after = text.slice(end);
    const added = `${trigger}${o.label}${/^\s/.test(after) ? '' : ' '}`;
    setText(text.slice(0, mention.start) + added + after);
    look(null);
    onMention?.(o);
    const caret = mention.start + added.length;
    // After the new text is in.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };
  useClickOutside([host, pop.panelRef], () => look(null), open);

  return (
    <FieldShell {...ids} slotName="mention-input" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div ref={mergeRefs(host, pop.triggerProps.ref)} data-slot={slot('mention-input', 'control')} className={cx(f.control, f[size], overlay.anchor, styles.control)} style={pop.triggerProps.style}>
        <textarea
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, input)}
          data-slot={slot('mention-input', 'input')}
          className={cx(f.native, styles.input)}
          rows={rows}
          value={text}
          disabled={disabled}
          required={required}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-controls={open ? list.listId : undefined}
          aria-activedescendant={open ? list.activeId : undefined}
          onChange={(e) => {
            setText(e.currentTarget.value);
            follow(e.currentTarget);
          }}
          onSelect={(e) => {
            onSelect?.(e);
            follow(e.currentTarget);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (!open || e.defaultPrevented || e.nativeEvent.isComposing) return;
            const current = loading ? undefined : list.shown[list.active];
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') list.move(e.key === 'ArrowDown' ? 1 : -1);
            else if ((e.key === 'Enter' || e.key === 'Tab') && current) pick(current);
            else if (e.key === 'Escape') {
              dismissed.current = mention.start;
              look(null);
            } else return;
            e.preventDefault();
            e.stopPropagation();
          }}
        />
      </div>
      <div {...pop.panelProps} data-slot={slot('mention-input', 'panel')} className={cx(overlay.popover, overlay.panel, optionStyles.panel, styles.panel)}>
        {open && <OptionList component="mention-input" list={list} label="Mention" isSelected={() => false} onPick={pick} loading={loading} />}
      </div>
    </FieldShell>
  );
}
