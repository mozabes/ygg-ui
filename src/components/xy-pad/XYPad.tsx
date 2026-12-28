import { useRef, type PointerEvent } from 'react';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import { HiddenValue } from '../../internal/HiddenValue';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './XYPad.module.css';

export type XYPadProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  Omit<FieldProps, 'required'> & {
    /** `[across, up]` (controlled). Use with `onChange`. */
    value?: [number, number];
    /** Starting `[across, up]`, uncontrolled. Default: the middle. */
    defaultValue?: [number, number];
    /** Fires with both numbers while the handle moves. */
    onChange?: (value: [number, number]) => void;
    /** The least of both numbers: the left and the bottom. Default -1. */
    min?: number;
    /** The most of both numbers: the right and the top. Default 1. */
    max?: number;
    step?: number;
    /** Submit both numbers with a form: two values under this name, across first. */
    name?: string;
    /** What the two directions are called, for a screen reader. */
    axes?: [string, string];
    disabled?: boolean;
    /** How a number is read out. */
    format?: (n: number) => string;
  };

/**
 * One handle that sets two numbers: across and up. Its height is `--ygg-xy-pad-height`.
 * A press anywhere moves the handle there. Each direction is a native range input, for the arrow keys.
 *
 * Parts (`data-slot`): `xy-pad`, `xy-pad-handle`.
 */
export function XYPad({
  value,
  defaultValue,
  onChange,
  min = -1,
  max = 1,
  step = 0.01,
  name,
  axes = ['Across', 'Up'],
  disabled,
  format = String,
  label,
  helpText,
  error,
  className,
  style,
  id,
  onPointerDown,
  onPointerMove,
  ...rest
}: XYPadProps) {
  const [now, setNow] = useControllableState<[number, number]>({ value, defaultValue: defaultValue ?? [(min + max) / 2, (min + max) / 2], onChange });
  const ids = useFieldIds({ id, helpText, error });
  const first = useRef<HTMLInputElement>(null);
  const [x, y] = now;
  const share = (n: number) => `${((Math.min(max, Math.max(min, n)) - min) / (max - min || 1)) * 100}%`;
  const places = (String(step).split('.')[1] ?? '').length;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const at = (part: number) => Number(Math.min(max, Math.max(min, min + Math.round((part * (max - min)) / step) * step)).toFixed(places));
    const next: [number, number] = [at((e.clientX - box.left) / box.width), at((box.bottom - e.clientY) / box.height)];
    if (next[0] !== x || next[1] !== y) setNow(next);
  };
  const input = (which: 0 | 1) => (
    <input
      ref={which === 0 ? first : undefined}
      type="range"
      {...(which === 0 ? ids.controlAria : { 'aria-describedby': ids.controlAria['aria-describedby'], 'aria-invalid': ids.controlAria['aria-invalid'] })}
      aria-label={axes[which]}
      aria-valuetext={format(now[which])}
      aria-orientation={which === 0 ? 'horizontal' : 'vertical'}
      className={styles.input}
      min={min}
      max={max}
      step={step}
      value={now[which]}
      disabled={disabled}
      onChange={(e) => setNow(which === 0 ? [Number(e.target.value), y] : [x, Number(e.target.value)])}
    />
  );

  return (
    <FieldShell {...ids} slotName="xy-pad" label={label} disabled={disabled} className={className} style={style}>
      <div
        role="group"
        aria-labelledby={label ? `${ids.controlId}-label` : undefined}
        {...rest}
        className={styles.pad}
        data-disabled={disabled || undefined}
        style={{ '--ygg-x': share(x), '--ygg-y': share(y) } as StyleWithVars}
        // Keeps the focus on the handle.
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (disabled || e.button !== 0) return;
          if (e.nativeEvent.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
          first.current?.focus({ preventScroll: true });
          move(e);
        }}
        onPointerMove={(e) => {
          onPointerMove?.(e);
          if (!disabled && e.buttons & 1) move(e);
        }}
      >
        {input(0)}
        {input(1)}
        <span className={styles.handle} data-slot="xy-pad-handle" />
      </div>
      <HiddenValue name={name} value={[String(x), String(y)]} disabled={disabled} />
    </FieldShell>
  );
}
