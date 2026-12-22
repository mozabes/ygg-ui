import { useEffect, type ReactNode } from 'react';
import { compose } from '../../internal/compose';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { CalendarIcon, CloseIcon } from '../../internal/icons';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import touch from '../../internal/touch.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import type { ISODate } from '../calendar/dates';
import styles from './DatePicker.module.css';

export interface PickerBase extends FieldProps {
  /** Shown while no date is chosen. */
  placeholder?: string;
  /** Dim it and block opening. */
  disabled?: boolean;
  /** First day that can be chosen. */
  min?: ISODate;
  /** Last day that can be chosen. */
  max?: ISODate;
  /** Return true for days that can't be chosen. */
  isDateDisabled?: (date: ISODate) => boolean;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
  /** BCP 47 locale for month and weekday names and the shown date. */
  locale?: string;
  /** Height and text size. */
  size?: ControlSize;
  /** How the value is shown on the button. */
  format?: Intl.DateTimeFormatOptions;
}

export type ButtonProps = Omit<PropsOf<'button'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'children'>;

interface ShellProps extends FieldProps {
  component: string;
  empty: boolean;
  text: string;
  placeholder: string;
  clear?: () => void;
  panelLabel: string;
  size: ControlSize;
  /** The button's native props, plus className, style and id for the field. */
  native: ButtonProps;
  /** An input to type in, in place of the button. Gets what the button would. */
  field?: (props: object) => ReactNode;
  calendar: (close: () => void) => ReactNode;
  children?: ReactNode;
}

/** What the date pickers share: the field, the button (or input), the clear button and the panel. */
export function PickerShell({ component, empty, text, placeholder, clear, panelLabel, size, native, field, calendar, children, label, helpText, error, required }: ShellProps) {
  const { className, style, id, ref, name, disabled, onClick, onPointerDown, onKeyDown, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest } = native;
  const ids = useFieldIds({ id, name, helpText, error, missing: !!required && empty, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const pop = usePopover({ placement: 'bottom-start', distance: 4 });
  const { open, panelRef } = pop;
  // The keyboard starts on the chosen day. What is in the panel can't do this itself: it mounts
  // before the panel shows, and nothing hidden takes the focus.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>(':is([role=grid], [role=group]) [tabindex="0"]')?.focus();
  }, [open, panelRef]);
  const opener = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': pop.open,
    disabled,
    onPointerDown: pop.triggerProps.onPointerDown,
    onClick: pop.triggerProps.onClick,
  };
  return (
    <FieldShell {...ids} slotName={component} label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot(component, 'control')} className={cx(styles.box, overlay.anchor, field && f.control, field && f[size])} style={pop.triggerProps.style}>
        {field ? (
          <>
            {field({ ...rest, ...ids.controlAria, ref, disabled, onClick, onPointerDown, onKeyDown, placeholder, className: f.native, 'data-slot': slot(component, 'input') })}
            {clear && <ClearButton component={component} onClick={clear} />}
            <button type="button" ref={pop.triggerProps.ref} aria-label={panelLabel} data-slot={slot(component, 'trigger')} className={cx(f.iconButton, touch.target)} {...opener}>
              <CalendarIcon />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              {...rest}
              {...ids.controlAria}
              {...opener}
              ref={mergeRefs(ref, pop.triggerProps.ref)}
              data-slot={slot(component, 'trigger')}
              onPointerDown={compose(onPointerDown, opener.onPointerDown)}
              onClick={compose(onClick, opener.onClick)}
              onKeyDown={compose(onKeyDown, pop.triggerProps.onKeyDown)}
              className={cx(f.control, f[size], styles.trigger, !text && styles.placeholder, clear && styles.clearable)}
            >
              <CalendarIcon className={styles.icon} />
              {text || placeholder}
            </button>
            {clear && <ClearButton component={component} onClick={clear} className={styles.clear} />}
          </>
        )}
      </div>
      {children}
      <div {...pop.panelProps} data-slot={slot(component, 'panel')} role="dialog" aria-label={panelLabel} className={cx(overlay.popover, overlay.panel, overlay.scroll)}>
        {pop.open &&
          calendar(() => {
            pop.setOpen(false);
            pop.triggerRef.current?.focus();
          })}
      </div>
    </FieldShell>
  );
}

function ClearButton({ component, onClick, className }: { component: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" data-slot={slot(component, 'clear')} aria-label="Clear" className={cx(f.iconButton, touch.target, className)} onClick={onClick}>
      <CloseIcon />
    </button>
  );
}
